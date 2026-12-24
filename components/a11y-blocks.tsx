/**
 * Accessibility blocks of component pages, from the package manifest (`a11y` in the stories; Figma Component ·
 * Accessibility 107:2591): what the component provides, the keyboard table, the testing status with one row per
 * screen reader and the screen reader tutorial, whose steps lead through the Playground. "Report a result" opens a prefilled
 * issue in the design system repo, the same template Storybook uses. Optional data stays optional: a component
 * without keyboard data or notes shows no table for it, and an untested screen reader says so;
 * the keyboard block then says whether Tab stops on the component or moves past it.
 */
import { Badge, Link, List, ListItem, StaticTable } from '@med-o/ui';
import type { ManifestComponent } from './manifest';
import { TableColumns } from './mdx/content';
import { Heading } from './heading';
import { RichText } from './rich-text';
import { ScreenReaderTabs } from './screen-reader-tabs';
import { GESTURES, SCREEN_READERS, stepsFor, type ScreenReader } from './screen-readers';
import { RESOURCES } from './site-data';

const REPO = RESOURCES.find((r) => r.label === 'GitHub')!.href;
const DATE = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });

type Steps = [string, string][];

/** A new issue from the "Screen reader test" template, with component, screen reader and steps filled in. */
function reportUrl(component: string, reader: ScreenReader, steps: Steps) {
  const query = new URLSearchParams({
    template: 'screen-reader-test.yml',
    title: `Screen reader test: ${component}, ${reader.name}`,
    component,
    reader: `${reader.name} (${reader.setup})`,
    steps: steps.map(([action, hear], i) => `- [ ] ${i + 1}. ${action} Expected: ${hear}`).join('\n'),
  });
  return `${REPO}/issues/new?${query}`;
}

/** What med.o provides: the component's accessibility notes as a check list. */
export function A11yNotes({ entry }: { entry: ManifestComponent }) {
  const notes = entry.a11y.notes ?? [];
  if (!notes.length) return null;
  return (
    <List type="check" size="md">
      {notes.map((note) => (
        <ListItem key={note}>
          <RichText text={note} />
        </ListItem>
      ))}
    </List>
  );
}

/**
 * The manifest's keys, or one sentence without them. The manifest does not say whether a component takes focus, so a
 * page of one that does not (Badge, Container) writes `focus={false}`; keys and `focus={false}` together fail the build.
 */
export function KeyboardTable({ entry, focus = true }: { entry: ManifestComponent; focus?: boolean }) {
  const keys = entry.a11y.keyboard ?? [];
  if (!focus && keys.length) {
    throw new Error(`KeyboardTable for ${entry.name}: focus={false}, but the manifest lists ${keys.length} keys for it.`);
  }
  if (!focus) return <p className="medo-text-body-md">{entry.name} takes no focus; Tab moves past it.</p>;
  if (!keys.length) return <p className="medo-text-body-md">{entry.name} has no keys of its own beyond Tab.</p>;
  return (
    <StaticTable variant="content" caption={`${entry.name} keyboard`} captionHidden>
      <TableColumns headers={['Key', 'Action']} />
      <thead>
        <tr>
          <th scope="col">Key</th>
          <th scope="col">Action</th>
        </tr>
      </thead>
      <tbody>
        {keys.map(([key, action], index) => (
          // A key can stand in two rows (Enter in a field and in its results), so the row's position is its key.
          <tr key={index}>
            <td>{key}</td>
            <td className="medo-text-secondary">
              <RichText text={action} />
            </td>
          </tr>
        ))}
      </tbody>
    </StaticTable>
  );
}

/** The automated check and one row per screen reader: result, versions and date, and a link to report a result. */
export function TestingStatus({ entry }: { entry: ManifestComponent }) {
  const test = entry.a11y.screenReader;
  const steps: Steps = test?.steps ?? [];
  return (
    <StaticTable variant="content" caption={`${entry.name} testing status`} captionHidden>
      <thead>
        <tr>
          <th scope="col">Test</th>
          <th scope="col">Result</th>
          <th scope="col">
            <span className="medo-visually-hidden">Report</span>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>
            <span className="medo-text-label-md-strong">Automated</span>
            <br />
            <span className="medo-text-secondary">axe</span>
          </td>
          <td>
            <Badge tone="success" size="sm">
              Passed
            </Badge>
            <p className="medo-text-secondary">WCAG 2.2 A and AA in the Storybook tests. A violation fails the build.</p>
          </td>
          <td />
        </tr>
        {SCREEN_READERS.map((reader) => {
          const result = test?.tested?.find((t) => t.reader === reader.id);
          return (
            <tr key={reader.id}>
              <td>
                <span className="medo-text-label-md-strong">{reader.name}</span>
                <br />
                <span className="medo-text-secondary">{reader.setup}</span>
              </td>
              <td>
                {result ? (
                  <>
                    <Badge tone={result.result === 'passed' ? 'success' : 'warning'} size="sm">
                      {result.result === 'passed' ? 'Passed' : 'Issues'}
                    </Badge>
                    <p className="medo-text-secondary">
                      Tested with {result.versions} on {DATE.format(new Date(`${result.date}T12:00:00Z`))}
                      {result.issue ? ` (#${result.issue})` : ''}
                    </p>
                  </>
                ) : (
                  <Badge tone="neutral" size="sm">
                    Not tested
                  </Badge>
                )}
              </td>
              <td>
                {steps.length > 0 && (
                  <Link href={reportUrl(entry.name, reader, steps)} variant="standalone" size="sm" external target="_blank">
                    Report a result<span className="medo-visually-hidden"> for {reader.name}</span>
                  </Link>
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </StaticTable>
  );
}

/**
 * The tutorial of a screen reader test, one tab per screen reader: turn it on, the keys or gestures this component
 * needs, the manifest's steps through the Playground, and where to report. The setup and the keys are the ones of the
 * guide (screen-readers.ts). A component without steps fails the build, because its page promises a test.
 */
export function ScreenReaderSteps({ entry }: { entry: ManifestComponent }) {
  const steps: Steps = entry.a11y.screenReader?.steps ?? [];
  if (!steps.length) throw new Error(`ScreenReaderSteps: the manifest has no screen reader steps for ${entry.name}.`);
  return (
    <>
      <p className="medo-text-body-md">
        Only a person can tell whether the {entry.name} makes sense by ear. You need no experience and one of these three
        devices. Choose yours: the steps are the same, only the keys and gestures differ.
      </p>
      <ScreenReaderTabs
        items={SCREEN_READERS.map((reader) => ({
          id: reader.id,
          label: reader.name,
          content: <Tutorial name={entry.name} reader={reader} steps={stepsFor(reader, steps)} />,
        }))}
      />
      <Link href="/docs/guides/screen-reader-testing" variant="standalone">
        The whole guide to screen reader testing
      </Link>
    </>
  );
}

/** One tab of the tutorial. */
function Tutorial({ name, reader, steps }: { name: string; reader: ScreenReader; steps: Steps }) {
  const actions = steps.map(([action]) => action).join(' ');
  const gestures = GESTURES.filter((gesture) => !gesture.when || gesture.when.test(actions));
  return (
    <div className="medo-prose">
      <Heading level={3} id={`start-${reader.id}`}>
        Turn on {reader.name}
      </Heading>
      <List type="number">
        {reader.start.map((text) => (
          <ListItem key={text}>
            <RichText text={text} />
          </ListItem>
        ))}
      </List>
      <Heading level={3} id={`keys-${reader.id}`}>
        {reader.id === 'nvda' ? 'The keys you need' : 'The gestures you need'}
      </Heading>
      <StaticTable variant="content" caption={`Keys and gestures of ${reader.name}`} captionHidden>
        <TableColumns headers={['Key', 'Action']} />
        <thead>
          <tr>
            <th scope="col">In the steps</th>
            <th scope="col">{reader.name}</th>
          </tr>
        </thead>
        <tbody>
          {gestures.map((gesture) => (
            <tr key={gesture.action}>
              <td>{gesture.action}</td>
              <td className="medo-text-secondary">
                <RichText text={gesture.keys[reader.id]} />
              </td>
            </tr>
          ))}
        </tbody>
      </StaticTable>
      <Heading level={3} id={`steps-${reader.id}`}>
        Go through the steps
      </Heading>
      <p className="medo-text-body-md">
        The Playground is on the Guidelines tab. Listen only and don’t look at the screen, because what you see
        fills the gaps in what you hear.
      </p>
      <p className="medo-text-body-md">
        You don’t have to hear these exact words, and their order may differ. A step passes when you learn the same from
        it: the name, what kind of element it is and its state. “Dimmed”, “unavailable” and “disabled”, for example, all
        say that it cannot be used.
      </p>
      <StaticTable variant="content" caption={`${name} screen reader steps`} captionHidden>
        <thead>
          <tr>
            <th scope="col">Do</th>
            <th scope="col">You hear something like</th>
          </tr>
        </thead>
        <tbody>
          {steps.map(([action, hear]) => (
            <tr key={action}>
              <td>
                <RichText text={action} />
              </td>
              <td className="medo-text-secondary">
                <RichText text={hear} />
              </td>
            </tr>
          ))}
        </tbody>
      </StaticTable>
      <Heading level={3} id={`report-${reader.id}`}>
        Report the result
      </Heading>
      <p className="medo-text-body-md">
        Choose “Passed” when every step told you what it should. Choose “Issues” when a step left something out, said
        something wrong or put the focus in another place, and write down what you heard instead.
      </p>
      <Link href={reportUrl(name, reader, steps)} variant="standalone" external target="_blank">
        Report a result with {reader.name}
      </Link>
      <p className="medo-text-body-md">
        An issue opens on GitHub with the component and the steps filled in. Add the versions, such as “
        {reader.versions}”. <RichText text={reader.stop} />
      </p>
    </div>
  );
}
