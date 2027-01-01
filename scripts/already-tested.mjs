/**
 * Tells CI whether the commit on main was tested already, so nothing runs twice: a pull request that was up to date
 * with main brings exactly the files its own checks passed on.
 *
 *   node scripts/already-tested.mjs <workflow file>        writes done=true or done=false to GITHUB_OUTPUT
 *
 * True only when all of this holds, and false whenever something is missing or GitHub does not answer, so that in doubt
 * every check runs:
 *   - the event is a push, and the commit is the merge of a pull request from this repository
 *   - main has the same files as the last commit of the pull request (the same git tree): nothing else came in
 *   - the pull request had everything main had before the merge, so its checks ran on exactly these files
 *   - the newest run of this workflow for that last commit passed
 */
import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

/** `get` answers an API path below the repository with JSON. Returns the reason, with the pull request when it is done. */
export async function alreadyTested({ event, sha, repository, workflow, get }) {
  if (event !== 'push') return { done: false, reason: `a ${event} run always tests` };
  const pull = (await get(`commits/${sha}/pulls`)).find((each) => each.merged_at && each.merge_commit_sha === sha);
  if (!pull) return { done: false, reason: 'the commit is not the merge of a pull request' };
  if (pull.head.repo?.full_name !== repository) return { done: false, reason: `pull request ${pull.number} comes from a fork` };
  const [main, head] = await Promise.all([sha, pull.head.sha].map((each) => get(`git/commits/${each}`)));
  if (!main.tree?.sha || main.tree.sha !== head.tree?.sha) return { done: false, reason: `main has other files than pull request ${pull.number}` };
  const before = main.parents?.[0]?.sha;
  const { behind_by: behind } = before ? await get(`compare/${before}...${pull.head.sha}`) : {};
  if (behind !== 0) return { done: false, reason: `pull request ${pull.number} was not up to date with main` };
  const { workflow_runs: runs } = await get(`actions/workflows/${workflow}/runs?event=pull_request&head_sha=${pull.head.sha}&per_page=20`);
  const last = runs.filter((run) => run.head_sha === pull.head.sha).sort((a, b) => b.run_number - a.run_number)[0];
  if (last?.status !== 'completed' || last.conclusion !== 'success') return { done: false, reason: `the checks of pull request ${pull.number} did not all pass` };
  return { done: true, reason: `the same files passed in pull request ${pull.number}: ${last.html_url}` };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { GITHUB_EVENT_NAME: event, GITHUB_SHA: sha, GITHUB_REPOSITORY: repository, GITHUB_TOKEN: token, GITHUB_OUTPUT, GITHUB_STEP_SUMMARY } = process.env;
  const get = async (path) => {
    const answer = await fetch(`https://api.github.com/repos/${repository}/${path}`, {
      headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, 'X-GitHub-Api-Version': '2022-11-28' },
      signal: AbortSignal.timeout(20_000),
    });
    if (!answer.ok) throw new Error(`GitHub answered ${answer.status} for ${path}`);
    return answer.json();
  };
  const { done, reason } = await alreadyTested({ event, sha, repository, workflow: process.argv[2], get }).catch((error) => ({ done: false, reason: error.message }));
  const text = `${done ? 'Nothing to test again' : 'All checks run'}: ${reason}.`;
  console.log(text);
  if (GITHUB_OUTPUT) appendFileSync(GITHUB_OUTPUT, `done=${done}\n`);
  if (GITHUB_STEP_SUMMARY) appendFileSync(GITHUB_STEP_SUMMARY, `${text}\n`);
}
