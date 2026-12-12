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
 *   no data for them: <Playground /> · <UsageWhen /> (when, when not) · <UsageRules /> (do, don't) ·
 *   <A11yNotes /> (what med.o provides) · <KeyboardTable /> · <TestingStatus /> · <ScreenReaderSteps /> ·
 *   <StorybookCard />.
 *
 *   A live example: <Example><Button>Save changes</Button></Example>; with a label below: <ExampleTile label="Primary">;
 *   with a title and text next to it: <ExampleRow title="Primary" body="…">. Several tiles: <Grid>.
 *   MDX renders on the server: an example that needs state, an event handler or a render function is a client
 *   component in the route's examples.tsx, passed by the route and written in MDX by its name.
 *
 *   Spec images: ![Alt text that names the labeled parts](/spec/<component>/<name>.svg) (spec-image.tsx).
 *   Related components: <RelatedComponent component="Icon Button" subtitle="…" /> inside
 *   <Grid minItemSize="var(--medo-size-width-lg)">.
 */
import type { ComponentType } from 'react';
import type { MDXComponents } from 'mdx/types';
import { Badge, Button, List, ListItem, Stack } from '@med-o/ui';
import { A11yNotes, KeyboardTable, ScreenReaderSteps, TestingStatus } from '../a11y-blocks';
import { Example, ExampleRow, ExampleTile } from '../component-example';
import type { DocPage } from '../docs-content';
import { getComponent, type ManifestComponent } from '../manifest';
import { Playground, type PlaygroundControl } from '../playground';
import { RelatedComponent } from '../related-component';
import { StorybookCard } from '../storybook-card';
import { UsageRules, UsageWhen } from '../usage-blocks';
import { contentComponents } from './content';
import { Paragraph, SpecImage } from './spec-image';

const CHOICE = new Set(['inline-radio', 'radio', 'select']);

/** What a route sets for its Playground (components/component-route.tsx). */
export interface PlaygroundOptions {
  /** A client component that renders the composition from the control values (components/playground.tsx). */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- each stage types the values it reads
  stage?: ComponentType<any>;
  /** The manifest controls to show, by name, in this order. Default: every choice and on/off control. */
  controls?: readonly string[];
}

/** One manifest control as the Playground takes it, or undefined for a kind it does not show (text, number, object). */
function playgroundControl(control: NonNullable<ManifestComponent['playground']>['controls'][number]): PlaygroundControl | undefined {
  if (CHOICE.has(control.control) && control.options?.length) {
    const options = control.options.map((option) => (option === null ? 'none' : String(option)));
    const numeric = control.options.every((option) => typeof option === 'number');
    return {
      name: control.name,
      kind: 'choice',
      options,
      default: String(control.default ?? options[0]),
      mapping: control.mapping,
      ...(numeric && { numeric: true as const }),
    };
  }
  if (control.control === 'boolean') return { name: control.name, kind: 'boolean', default: control.default === true };
  return undefined;
}

/**
 * The manifest's controls for the Playground: the choices and switches, or the ones the route names. A named control
 * that the manifest does not have, or of a kind the Playground does not show, fails the build.
 */
function playgroundControls(entry: ManifestComponent, pick?: readonly string[]): PlaygroundControl[] {
  const all = entry.playground?.controls ?? [];
  if (!pick) return all.map(playgroundControl).filter((control) => control !== undefined);
  return pick.map((name) => {
    const control = all.find((c) => c.name === name);
    if (!control) {
      throw new Error(`Playground for ${entry.name}: the route names the control "${name}", the manifest has ${all.map((c) => c.name).join(', ') || 'none'}.`);
    }
    const shown = playgroundControl(control);
    if (!shown) {
      throw new Error(
        `Playground for ${entry.name}: control "${name}" is of kind "${control.control}", which the Playground does not show (components/playground.tsx).`,
      );
    }
    return shown;
  });
}

/**
 * The library components and client examples a page's route passes in, by name. Their props differ and some are
 * required (a Link's children), so the map does not fix them; MDX and the Playground stage pass what each takes.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- a map of components with unrelated props
export type RouteComponents = Record<string, ComponentType<any>>;

function PlaygroundBlock({ entry, components, options }: { entry: ManifestComponent; components: RouteComponents; options: PlaygroundOptions }) {
  if (!entry.playground && !options.stage) return null;
  const controls = playgroundControls(entry, options.controls);
  if (options.stage) return <Playground stage={options.stage} label={entry.name} controls={controls} />;
  const name = entry.import.name;
  const component = name ? components[name] : undefined;
  if (!component) {
    throw new Error(
      `Playground for ${entry.name}: its route does not pass ${name ?? 'a component'} – import it from ${entry.import.path} in app/docs/components/<page>/[[...tab]]/page.tsx, or give the route a playground.stage.`,
    );
  }
  return <Playground component={component} label={entry.name} controls={controls} />;
}

export const componentsComponents: MDXComponents = {
  ...contentComponents,
  p: Paragraph,
  img: SpecImage,
  List,
  ListItem,
  Badge,
  Stack,
  Button,
  Example,
  ExampleTile,
  ExampleRow,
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
    Playground: () => <PlaygroundBlock entry={entry} components={components} options={playground} />,
    UsageWhen: () => <UsageWhen entry={entry} />,
    UsageRules: () => <UsageRules entry={entry} />,
    A11yNotes: () => <A11yNotes entry={entry} />,
    KeyboardTable: () => <KeyboardTable entry={entry} />,
    TestingStatus: () => <TestingStatus entry={entry} />,
    ScreenReaderSteps: () => <ScreenReaderSteps entry={entry} />,
    StorybookCard: () => <StorybookCard entry={entry} />,
  };
}
