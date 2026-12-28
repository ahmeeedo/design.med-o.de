/**
 * Every component of the installed package with its status, the screen readers a person has tested it with, the newest
 * version with a breaking change to it, and the newest changelog version that names one of its parts, for the Component status page. A component that has no page of
 * its own links to the page that shows it. Server component.
 */
import { Badge, Link, StaticTable } from '@med-o/ui';
import { getVersions, releaseHref } from './changelog';
import { getDocs } from './docs-content';
import { getComponents, type ManifestComponent } from './manifest';
import { STATUS } from './status';

const READERS: Record<string, string> = { nvda: 'NVDA', voiceover: 'VoiceOver', talkback: 'TalkBack' };
const HEADERS = ['Component', 'Status', 'Screen readers', 'Last breaking change', 'Latest entry'];

/** True when the summary of a change names a part of the component in backticks: `Button`, `<Dialog>`, `toast()`. */
function names(summary: string, parts: Set<string>) {
  return [...summary.matchAll(/`([^`]+)`/g)].some(([, code]) => parts.has(/[A-Za-z]\w*/.exec(code)?.[0] ?? ''));
}

export async function StatusTable() {
  const [components, versions, docs] = await Promise.all([getComponents(), getVersions(), getDocs()]);
  const hrefOf = (component: ManifestComponent) => docs.find((doc) => doc.component === component.name)?.pageHref;

  return (
    <StaticTable variant="content" stack={false} aria-label="Status of every component">
      <thead>
        <tr>
          {HEADERS.map((header) => (
            <th key={header} scope="col">
              {header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {components.map((component) => {
          const parts = new Set(component.parts.map((part) => part.name));
          const latest = versions.find((version) => version.entries.some((entry) => names(entry.summary, parts)));
          const breaking = versions.find((version) => version.entries.some((entry) => entry.breaking && names(entry.summary, parts)));
          const tested = (component.a11y.screenReader?.tested ?? []).filter((test) => test.result === 'passed');
          const href = hrefOf(component);
          return (
            <tr key={component.name}>
              <td>{href ? <Link href={href}>{component.name}</Link> : component.name}</td>
              <td>
                <Badge size="sm" tone={STATUS[component.status].tone}>
                  {STATUS[component.status].label}
                </Badge>
              </td>
              <td>{tested.length ? tested.map((test) => READERS[test.reader] ?? test.reader).join(', ') : 'Not yet'}</td>
              <td>{breaking ? <Link href={`/docs/overview/migration#${breaking.id}`}>{breaking.version}</Link> : 'None'}</td>
              <td>{latest ? <Link href={releaseHref(versions, latest)}>{latest.version}</Link> : 'None yet'}</td>
            </tr>
          );
        })}
      </tbody>
    </StaticTable>
  );
}
