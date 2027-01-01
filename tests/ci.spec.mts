/** scripts/already-tested.mjs decides whether main runs its checks again. In every doubt it has to say no. */
import { expect, test } from '@playwright/test';
import { alreadyTested } from '../scripts/already-tested.mjs';

const pull = { number: 7, merged_at: '2027-01-01', merge_commit_sha: 'main', head: { sha: 'head', repo: { full_name: 'me/site' } } };
const run = { head_sha: 'head', run_number: 3, status: 'completed', conclusion: 'success', html_url: 'https://example.org/run' };
const ask = ({ event = 'push', pulls = [pull] as unknown[], trees = { main: 'a', head: 'a' } as Record<string, string>, behind = 0 as number | undefined, runs = [run] as unknown[] } = {}) =>
  alreadyTested({
    event,
    sha: 'main',
    repository: 'me/site',
    workflow: 'ci.yml',
    get: async (path: string) => {
      if (path.endsWith('/pulls')) return pulls;
      if (path.startsWith('git/commits/')) return { tree: { sha: trees[path.split('/')[2]] }, parents: [{ sha: 'before' }] };
      if (path === 'compare/before...head') return { behind_by: behind };
      return { workflow_runs: runs };
    },
  });

test('the same files that passed in the pull request are not tested again', async () => {
  expect((await ask()).done).toBe(true);
});

test('everything else is tested', async () => {
  const cases: [string, Parameters<typeof ask>[0]][] = [
    ['a pull request', { event: 'pull_request' }],
    ['the weekly run', { event: 'schedule' }],
    ['a commit pushed without a pull request', { pulls: [] }],
    ['a pull request from a fork', { pulls: [{ ...pull, head: { ...pull.head, repo: { full_name: 'them/site' } } }] }],
    ['main moved on before the merge', { trees: { main: 'b', head: 'a' } }],
    ['a pull request that was behind main, although the files are the same in the end', { behind: 2 }],
    ['trees that are not known', { trees: {} }],
    ['checks that failed', { runs: [{ ...run, conclusion: 'failure' }] }],
    ['checks that were cancelled after an earlier success', { runs: [run, { ...run, run_number: 4, conclusion: 'cancelled' }] }],
    ['checks that are still running', { runs: [{ ...run, status: 'in_progress', conclusion: null }] }],
    ['no run at all', { runs: [] }],
  ];
  for (const [name, options] of cases) expect((await ask(options)).done, name).toBe(false);
});
