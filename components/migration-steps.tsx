/**
 * The breaking changes of every version, newest first, for the Migration page: what changed and what to do, from the
 * "**Breaking:** … Update: …" paragraphs of the changesets (changelog.ts). A version is a section with its number as the
 * heading, so “On this page” and links reach it. Server component.
 */
import { Link, StaticTable } from '@med-o/ui';
import { getVersions, isBreaking } from './changelog';
import { Heading } from './heading';
import { RichText } from './rich-text';

/** A sentence starts with a capital letter; the changesets continue after a colon in lowercase. Code stays as it is. */
const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const DATE = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' });

export async function MigrationSteps() {
  const versions = (await getVersions()).filter(isBreaking);
  return versions.map((version) => (
    <section key={version.version} className="medo-prose" aria-labelledby={version.id}>
      <Heading level={2} id={version.id}>
        {version.version}
      </Heading>
      {version.date && (
        <p>
          Released on <time dateTime={version.date}>{DATE.format(new Date(`${version.date}T00:00:00Z`))}</time>.{' '}
          <Link href={`/docs/overview/changelog#${version.id}`}>
            All changes<span className="medo-visually-hidden"> in {version.version}</span>
          </Link>
        </p>
      )}
      <StaticTable variant="content" stack aria-labelledby={version.id}>
        <colgroup>
          <col style={{ inlineSize: '50%' }} />
          <col style={{ inlineSize: '50%' }} />
        </colgroup>
        <thead>
          <tr>
            <th scope="col">What changed</th>
            <th scope="col">What to do</th>
          </tr>
        </thead>
        <tbody>
          {version.entries
            .filter((entry) => entry.breaking)
            .map(({ key, breaking }) => (
              <tr key={key}>
                <td>
                  <RichText text={sentence(breaking!.text)} />
                  {breaking!.typesOnly && ' Only the types change, nothing at runtime.'}
                </td>
                <td>{breaking!.update ? <RichText text={sentence(breaking!.update)} /> : 'As described under “What changed”.'}</td>
              </tr>
            ))}
        </tbody>
      </StaticTable>
    </section>
  ));
}
