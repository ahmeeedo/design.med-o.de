/**
 * The components MDX map: contentComponents (content.tsx) plus the blocks of component pages – the Playground, usage,
 * accessibility and the Storybook card from the package manifest, live examples, spec images, lists and badges. Only
 * the component routes load it, so the Playground's client code stays off the other areas (see base.tsx).
 * componentsComponentsFor(doc, components) binds the data blocks to the page's component (front matter `component`),
 * so MDX writes <Playground /> without naming it again, and it checks that front matter and manifest agree.
 * `components` are what the page's route passes (components/component-route.tsx): the library components it imports
 * from @med-o/ui and its own client examples. The Playground renders the manifest's export from them, or the route's
 * stage; MDX examples may use them. A page uses no other library component than these and the shared ones below –
 * one route per page, so a page ships only its own components.
 *
 * Authoring, for copying into new component pages:
 *
 *   Data blocks, each under its own "##" or after the text it belongs to; they render nothing when the manifest has
 *   no data for them: <Playground /> · <UsageWhen /> (when, when not) · <A11yNotes /> (what is built in) · <KeyboardTable /> (a component that takes no focus:
 *   <KeyboardTable focus={false} />) · <TestingStatus /> · <ScreenReaderSteps />. On the Code tab: <ImportCode /> ·
 *   <PartsTable /> · <PropsTables /> (api-blocks.tsx) and <StorybookCard /> at the end. On the Styling tab: <ClassesAndStates />; a table
 *   cell with only a token name copies its CSS variable (token-cell.tsx).
 *
 *   A live example: <Example><Button>Save changes</Button></Example>.
 *   The variants, under "## Variants and states" (variants.tsx): <Variants> with one
 *   <Variant title="Primary" body="The main action of an area.">…</Variant> each; <Variants layout="full"> for
 *   components that need the width of the column. The states, below them under "### States" (states.tsx): <States> with
 *   one <State name="Disabled" text="…"> each, in a fixed order; Hover, Pressed and Focus take target=".medo-button".
 *   Do and don't, once per Guidelines tab, with the rules of the manifest below the pair (do-dont.tsx):
 *   <DoDont><Do caption="Name the action with a verb."><Button>Save changes</Button></Do><Dont caption="…">…</Dont></DoDont>.
 *   Without a pair the block is the two lists: <DoDont />.
 *   MDX renders on the server: an example that needs state, an event handler or a render function is a client
 *   component in the route's examples.tsx, passed by the route and written in MDX by its name.
 *
 *   Spec images from the live component (components/spec): the parts with numbered markers and the list below,
 *   <Anatomy label="…" parts={[{ target: '.medo-accordion__title', name: 'Title', text: '…', side: 'top' }]}>, and
 *   sizes and distances with their tokens, <Measure label="…" lines={[{ kind: 'size', target: '…', axis: 'block',
 *   token: 'space-12' }]}>. `target` is a CSS selector inside the example. A drawn image stays possible:
 *   ![Alt text that names the labeled parts](/spec/<component>/<name>.svg) (spec-image.tsx).
 *   Related components: <RelatedComponent component="Icon Button" subtitle="…" /> inside
 *   <Grid minItemSize="var(--medo-size-width-lg)">.
 */
import type { ComponentType, ReactNode } from 'react';
import type { MDXComponents } from 'mdx/types';
import { Badge, Button, List, ListItem, Stack } from '@med-o/ui';
import { ImportCode, PartsTable, PropsTables } from '../api-blocks';
import { A11yNotes, KeyboardTable, ScreenReaderSteps, TestingStatus } from '../a11y-blocks';
import { Example } from '../component-example';
import { State, States } from '../states';
import { Variant, Variants } from '../variants';
import { Anatomy } from '../spec/anatomy';
import { Measure } from '../spec/measure';
import type { DocPage } from '../docs-content';
import { getComponent, type ManifestComponent } from '../manifest';
import { playgroundPictures } from '../overlay-pictures';
import { Playground, type PlaygroundCondition, type PlaygroundControl } from '../playground';
import { needsSelect } from '../playground-choice';
import type { ChoiceSelectProps } from '../playground-select';
import { RelatedComponent } from '../related-component';
import { StorybookCard } from '../storybook-card';
import { ClassesAndStates } from '../styling-blocks';
import { TokenCell } from '../token-cell';
import { UsageWhen } from '../usage-blocks';
import { Do, DoDont, Dont, type DoDontRules } from '../do-dont';
import { contentComponents } from './content';
import { Paragraph, SpecImage } from './spec-image';

const CHOICE = new Set(['inline-radio', 'radio', 'select']);

/** A controlled state and the handler that reports its change, as React Aria names them (components/playground.tsx). */
const CONTROLLED: Record<string, string> = { isSelected: 'onChange', isOpen: 'onOpenChange', isExpanded: 'onExpandedChange' };

/** What a route sets for its Playground (components/component-route.tsx). */
export interface PlaygroundOptions {
  /** A client component that renders the composition from the control values (components/playground.tsx). */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- each stage types the values it reads
  stage?: ComponentType<any>;
  /**
   * ChoiceSelect of components/playground-select.tsx, only on a page whose main choice has too many options for a row of
   * segments. The build says when it is missing and when it is not needed, so no page carries the Select for nothing.
   */
  select?: ComponentType<ChoiceSelectProps>;
  /** The manifest controls to show, by name, in this order. Default: every choice and on/off control. */
  controls?: readonly string[];
  /**
   * When a control applies, by control name: the story's argTypes `if`, which the manifest does not carry
   * (`{ icon: { arg: 'dot', truthy: false } }`). Both controls must be shown; the Playground hides the control otherwise.
   */
  when?: Readonly<Record<string, PlaygroundCondition>>;
}

type ManifestControl = NonNullable<ManifestComponent['playground']>['controls'][number];

/** Types whose value is no text: an element, a function, an object or a list. */
const NO_TEXT = /ReactNode|=>|\[\]|\{|Action\b/;

/**
 * How the code of the Playground writes an option. A text goes in as it is (`variant="ghost"`), a mapped option as the
 * text it stands for (`href="#"`) or as the prop it maps to (icon: start is `startIcon`). For a prop that takes an
 * element, a function or a list the option is only a name of this site ("buttons"), so the code shows `footer={…}`.
 */
function codeOf(entry: ManifestComponent, control: ManifestControl): { code?: 'slot' | 'mapped' } {
  if (control.mapping) return Object.values(control.mapping).some((name) => entry.props.some((prop) => prop.name === name)) ? {} : { code: 'mapped' };
  return NO_TEXT.test(entry.props.find((prop) => prop.name === control.name)?.type ?? '') ? { code: 'slot' } : {};
}

/** One manifest control as the Playground takes it, or undefined for a kind it does not show (text, number, object). */
function playgroundControl(entry: ManifestComponent, control: ManifestControl): PlaygroundControl | undefined {
  if (CHOICE.has(control.control) && control.options?.length) {
    const options = control.options.map((option) => (option === null ? 'none' : String(option)));
    const numeric = control.options.every((option) => typeof option === 'number');
    return {
      name: control.name,
      label: control.label,
      kind: 'choice',
      options,
      optionLabels: control.optionLabels ?? options,
      default: String(control.default ?? options[0]),
      mapping: control.mapping,
      ...codeOf(entry, control),
      ...(numeric && { numeric: true as const }),
    };
  }
  if (control.control === 'boolean') {
    const handler = CONTROLLED[control.name];
    if (handler && !entry.props.some((prop) => prop.name === handler)) {
      throw new Error(`Playground for ${entry.name}: control "${control.name}" is a controlled state, but the manifest lists no ${handler} to report its change.`);
    }
    return { name: control.name, label: control.label, kind: 'boolean', default: control.default === true, ...(handler && { handler }) };
  }
  return undefined;
}

/**
 * The manifest's controls for the Playground: the choices and switches, or the ones the route names, each with the
 * route's condition. A named control that the manifest does not have, or of a kind the Playground does not show, fails
 * the build; so does a condition on or about a control that is not shown, or with a value that control cannot take.
 */
function playgroundControls(entry: ManifestComponent, pick?: readonly string[], when: PlaygroundOptions['when'] = {}): PlaygroundControl[] {
  const all = entry.playground?.controls ?? [];
  const controls = pick
    ? pick.map((name) => {
        const control = all.find((c) => c.name === name);
        if (!control) {
          throw new Error(`Playground for ${entry.name}: the route names the control "${name}", the manifest has ${all.map((c) => c.name).join(', ') || 'none'}.`);
        }
        const shown = playgroundControl(entry, control);
        if (!shown) {
          throw new Error(
            `Playground for ${entry.name}: control "${name}" is of kind "${control.control}", which the Playground does not show (components/playground.tsx).`,
          );
        }
        return shown;
      })
    : all.map((control) => playgroundControl(entry, control)).filter((control) => control !== undefined);

  for (const [name, condition] of Object.entries(when)) {
    const control = controls.find((c) => c.name === name);
    const arg = controls.find((c) => c.name === condition.arg);
    const shown = controls.map((c) => c.name).join(', ');
    if (!control) throw new Error(`Playground for ${entry.name}: playground.when names the control "${name}", the Playground shows ${shown}.`);
    if (!arg || arg === control) {
      throw new Error(`Playground for ${entry.name}: the condition of "${name}" reads "${condition.arg}", which must be another control the Playground shows (${shown}).`);
    }
    const value = 'eq' in condition ? condition.eq : 'neq' in condition ? condition.neq : undefined;
    const fits = value === undefined || (arg.kind === 'choice' ? arg.options.includes(String(value)) : typeof value === 'boolean');
    if (!fits) throw new Error(`Playground for ${entry.name}: the condition of "${name}" compares "${condition.arg}" with ${JSON.stringify(value)}, a value it cannot take.`);
    control.when = condition;
  }
  return controls;
}

/**
 * The library components and client examples a page's route passes in, by name. Their props differ and some are
 * required (a Link's children), so the map does not fix them; MDX and the Playground stage pass what each takes.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- a map of components with unrelated props
export type RouteComponents = Record<string, ComponentType<any>>;

function PlaygroundBlock({ page, entry, components, options }: { page: string; entry: ManifestComponent; components: RouteComponents; options: PlaygroundOptions }) {
  if (!entry.playground && !options.stage) return null;
  const controls = playgroundControls(entry, options.controls, options.when);
  // The main choice stands in the bar: the variant, or else the first choice that applies (components/playground.tsx).
  const choices = controls.filter((control) => control.kind === 'choice');
  const variant = choices.find((control) => control.name === 'variant');
  const main = variant ? [variant] : choices.slice(0, choices.findIndex((control) => !control.when) + 1 || choices.length);
  const needs = main.some((control) => needsSelect(control.optionLabels));
  if (needs !== Boolean(options.select)) {
    throw new Error(`Playground for ${entry.name}: ${needs ? 'its main choice needs a Select, so the route has to pass `select: ChoiceSelect`' : 'its main choice needs no Select, so the route must not pass `select`'} (components/playground-select.tsx).`);
  }
  const select = options.select;
  const name = entry.import.name;
  // The manifest leaves out the children that a Table takes from React Aria.
  const hasContent = name === 'Table' || Boolean(entry.parts.find((part) => part.name === name)?.props.some((prop) => prop.name === 'children'));
  if (options.stage) return <Playground stage={options.stage} label={entry.name} tag={name} hasContent={hasContent} controls={controls} pictures={playgroundPictures(page)} select={select} />;
  const component = name ? components[name] : undefined;
  if (!component) {
    throw new Error(
      `Playground for ${entry.name}: its route does not pass ${name ?? 'a component'} – import it from ${entry.import.path} in app/docs/components/<page>/[[...tab]]/page.tsx, or give the route a playground.stage.`,
    );
  }
  return <Playground component={component} label={entry.name} tag={name} hasContent={hasContent} controls={controls} select={select} />;
}

export const componentsComponents: MDXComponents = {
  ...contentComponents,
  p: Paragraph,
  img: SpecImage,
  td: TokenCell,
  List,
  ListItem,
  Badge,
  Stack,
  Button,
  Example,
  Variants,
  Variant,
  States,
  State,
  Anatomy,
  Measure,
  Do,
  Dont,
  RelatedComponent,
};

/** The map for one component page: the data blocks bound to its manifest entry. */
export async function componentsComponentsFor(doc: DocPage, components: RouteComponents, playground: PlaygroundOptions = {}): Promise<MDXComponents> {
  if (!doc.component) throw new Error(`${doc.file.path}: a component page needs \`component\` in its front matter`);
  const entry = await getComponent(doc.component);
  const problems = [
    doc.status && doc.status !== entry.status ? `status is "${doc.status}", the manifest says "${entry.status}"` : '',
    doc.storybookId && doc.storybookId !== entry.storybookId ? `storybookId is "${doc.storybookId}", the manifest says "${entry.storybookId}"` : '',
  ].filter(Boolean);
  if (problems.length) throw new Error(`${doc.file.path}: front matter and manifest disagree – ${problems.join('; ')}`);

  return {
    ...componentsComponents,
    ...components,
    ImportCode: () => <ImportCode entry={entry} />,
    PartsTable: () => <PartsTable entry={entry} />,
    PropsTables: () => <PropsTables entry={entry} />,
    Playground: () => <PlaygroundBlock page={doc.slug} entry={entry} components={components} options={playground} />,
    UsageWhen: () => <UsageWhen entry={entry} />,
    DoDont: ({ rules = entry.usage, children }: { rules?: DoDontRules; children?: ReactNode }) => <DoDont rules={rules} self={entry.name}>{children}</DoDont>,
    ClassesAndStates: () => <ClassesAndStates entry={entry} />,
    A11yNotes: () => <A11yNotes entry={entry} />,
    KeyboardTable: ({ focus }: { focus?: boolean }) => <KeyboardTable entry={entry} focus={focus} />,
    TestingStatus: () => <TestingStatus entry={entry} />,
    ScreenReaderSteps: () => <ScreenReaderSteps entry={entry} />,
    StorybookCard: () => <StorybookCard entry={entry} />,
  };
}
