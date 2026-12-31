/**
 * “Classes and states” on the Styling tab, from the package manifest (`styling` in the stories): the classes of the
 * component with what each one is, and the attributes it sets in a state. Both are what a rule of an app selects.
 * The manifest names the states; what they mean is the same for every component, so it is written here once.
 */
import { Code, Link, StaticTable } from '@med-o/ui';
import type { ManifestComponent } from './manifest';
import { TableColumns } from './mdx/content';
import { RichText } from './rich-text';

const STATES: Record<string, string> = {
  'data-hovered': 'The pointer is over it. Not on touch.',
  'data-pressed': 'It is being pressed.',
  'data-focus-visible': 'It has the keyboard focus.',
  'data-focused': 'It has the focus, from the keyboard or a pointer.',
  'data-disabled': 'It can’t be used.',
  'data-readonly': 'Its value can be read, not changed.',
  'data-invalid': 'Its value is wrong.',
  'data-pending': 'An action is running.',
  'data-selected': 'It is selected or on.',
  'data-indeterminate': 'Some of the items below are selected.',
  'data-expanded': 'Its content is open.',
  'aria-expanded': 'Its group is open.',
  'data-open': 'Its list or menu is open.',
  'data-current': 'It stands for the current page or section.',
  'aria-current': 'It is the current page.',
  'aria-current (active dot)': 'The dot of the slide that shows.',
  'inert (items out of view)': 'Items out of view, which take no focus.',
  'data-draggable, data-dragging (the viewport under a mouse)': 'The row can be dragged, or is being dragged.',
  'data-animating (the viewport on its way to an item)': 'The row is on its way to an item.',
  'data-entering': 'It opens: the state the motion starts from.',
  'data-exiting': 'It closes: the state the motion ends in.',
  'data-dragging': 'It is being dragged.',
  'data-highlighted': 'A line named in `highlightLines`.',
  'data-language': 'The language of the code.',
  'data-placeholder': 'It has no value yet.',
  'data-selection-start': 'The first day of the period.',
  'data-selection-end': 'The last day of the period.',
  'data-today': 'The current day.',
  'data-unavailable': 'A day that can’t be picked.',
  'data-outside-month': 'A day of the month before or after.',
  'data-scrolled': 'The content below has been scrolled.',
  'data-state': '`loading`, `loaded` or `error`.',
  'data-state (idle, copied, failed)': 'What the last press did: nothing yet, a copy, or a copy the browser refused.',
  'data-checking': 'The code is being checked.',
  'data-open (a group on a phone)': 'The links of the group show.',
  'data-state="complete | current | upcoming"': 'Where the step stands.',
  'data-selection-mode': '`single` or `multiple`.',
  'data-has-submenu': 'The item opens a submenu.',
  'data-placement': 'The side it opened on.',
  'data-empty': 'The field has no text.',
  'data-allows-sorting': 'The column can be sorted.',
  'aria-sort': 'The direction of the sorting.',
  'data-scroll-start': 'There are more tabs before the visible ones.',
  'data-scroll-end': 'There are more tabs after the visible ones.',
  'data-allows-removing': 'The tag has a remove button.',
  'data-drop-target': 'A file is held over it.',
};

/** "medo-dialog__header, __title" → each class as code, the short ones as they are written. */
const Names = ({ text }: { text: string }) =>
  text.split(', ').map((name, index) => (
    <span key={name}>
      {index > 0 && ', '}
      <Code>{name}</Code>
    </span>
  ));

export function ClassesAndStates({ entry }: { entry: ManifestComponent }) {
  const { classes = [], states = [] } = entry.styling;
  const unknown = states.filter((state) => !STATES[state]);
  if (unknown.length) throw new Error(`Styling of ${entry.name}: no text for the state ${unknown.join(', ')} – add it to components/styling-blocks.tsx`);
  return (
    <>
      <p>
        Use them for a rule of your own. How that works is in the guide <Link href="/docs/guides/styling">Styling</Link>.
      </p>
      <StaticTable variant="content" caption={`${entry.name} classes`} captionHidden stack>
        <TableColumns headers={['Class', 'What it is']} />
        <thead>
          <tr>
            <th scope="col">Class</th>
            <th scope="col">What it is</th>
          </tr>
        </thead>
        <tbody>
          {classes.map(([name, text]) => (
            <tr key={name}>
              <td translate="no">
                <Names text={name} />
              </td>
              <td className="medo-text-secondary">
                <RichText text={text} />
              </td>
            </tr>
          ))}
        </tbody>
      </StaticTable>
      {states.length > 0 && (
        <StaticTable variant="content" caption={`${entry.name} states`} captionHidden stack>
          <TableColumns headers={['State', 'When it is set']} />
          <thead>
            <tr>
              <th scope="col">State</th>
              <th scope="col">When it is set</th>
            </tr>
          </thead>
          <tbody>
            {states.map((state) => (
              <tr key={state}>
                <td translate="no">
                  <Names text={state.replace(/ \(.*\)$/, '')} />
                </td>
                <td className="medo-text-secondary">
                  <RichText text={STATES[state]} />
                </td>
              </tr>
            ))}
          </tbody>
        </StaticTable>
      )}
    </>
  );
}
