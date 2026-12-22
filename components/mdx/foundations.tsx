/**
 * The foundations MDX map: contentComponents (content.tsx) plus the blocks of foundation pages – token tables,
 * color samples, palette ramps, spec images and the lists and badges of the guidelines. Only the foundations route
 * loads it, so its client code stays off the other areas (see base.tsx for the convention).
 *
 * Authoring, for copying into new pages:
 *
 *   Do and don't on the Guidelines tab (do-dont.tsx): <DoDont rules={{ do: ['…'], dont: ['…'] }}> with
 *   <Do caption="…" frame={false}> and <Dont …> around the two samples; frame={false} for a sample that draws its
 *   own surface.
 *
 *   The principles of a foundation, first on the Overview tab (principles.tsx): <Principles> with one
 *   <Principle title="Styles, not values">One or two sentences.</Principle> each.
 *
 *   A token table, one per section on the Tokens tab: <TokenTable groups={['surface', 'overlay']} label="Surface
 *   tokens" />. Groups are the token docs groups (surface, text, border, focus, action, state, feedback, avatar,
 *   code, shadow, or a palette family such as slate) list their color tokens with swatches; every other group (space,
 *   size, radius, typography, font, motion, layer, opacity, shadow …) lists Token · Value · Usage. Narrow a group
 *   with only={['size/icon']}. Usage comes from the token's description in @med-o/design-tokens, so it is never
 *   written here.
 *
 *   A surface with its text: <ColorSample surface="surface/brand-bold" title="New in 0.10" titleColor="text/on-brand"
 *   body="…" bodyColor="text/on-brand-secondary" caption="surface/brand-bold · text/on-brand" />. A principle tile:
 *   variant="tile" with titleAs="h3" and chips={['slate/50', 'slate/900']}. A do or don't sample:
 *   variant="example" with titleColor for the line's color; add `failing` to a don't sample whose pair fails contrast on
 *   purpose (the a11y test then skips its contrast check). Unknown token names fail the build.
 *
 *   A palette family: <PaletteRamp group="brand" label="Brand" alias="primary" />.
 *
 *   Steps in a row with arrows: <ColorFlow> around the blocks (Cards).
 *
 *   The layering model, live in Light and Dark: <LayeringModel />.
 *
 *   Typography: a part of the type scale <TypeScale only={['display', 'heading']} />, a typeface <TypefaceSpecimen
 *   family="sans" label="DM Sans" weights={['regular', 'bold']} />, one line in a style <TypeSample textStyle="body/sm"
 *   text="…" /> (components/foundation-samples/typography.tsx).
 *
 *   Spacing & sizes (components/foundation-samples/spacing-and-sizes.tsx): <SpacingRules />, <LayoutModes
 *   only={['layout/gap']} label="…" />, <SpaceScale />, <SizeScale prefix="size/icon" label="…" />, <RadiusScale />,
 *   <LayoutGrid />, <SpacingNesting label="…" /> and a do or don't row <GapRow gaps={['items', 'items']} label="…" />.
 *
 *   A spec image (an SVG with token colors, scripts/spec-svg.mjs): <SpecImage src="/spec/<page>/<name>.svg"
 *   alt="…" />, with a caption: wrap it in <Figure caption="…">. It is inlined, so it follows the theme.
 *
 *   Long content in a data table (wrap, one-line IDs, numbers, missing values): <LongContentTable />.
 *
 *   Elevation & motion: the levels in Light and Dark <ElevationLevels />, one floating panel <ElevationExample
 *   shadow="shadow/elevation/2" label="…" />, the motion replay <MotionCurves /> (a small client part, still on load),
 *   token tables for values too long for TokenTable <ShadowTokens prefix="shadow/elevation" label="…" />, <SpringTokens label="…" />.
 *
 *   Icons: the sizes <IconSizes />, the icons with a fixed meaning <IconMeanings />, a do or don't sample <IconExample
 *   icon="circle-alert" text="…" tone="danger" label="…" /> (components/foundation-samples/icons.tsx).
 */
import type { MDXComponents } from 'mdx/types';
import { Badge, Figure, List, ListItem, Stack } from '@med-o/ui';
import { ColorFlow, ColorSample, LayeringModel, PaletteRamp } from '../color-samples';
import { Do, DoDont, Dont } from '../do-dont';
import { Principle, Principles } from '../principles';
import { TokenTable } from '../token-tables';
import { TypeSample, TypeScale, TypefaceSpecimen } from '../foundation-samples/typography';
import { GapRow, LayoutGrid, LayoutModes, RadiusScale, SizeScale, SpaceScale, SpacingNesting, SpacingRules } from '../foundation-samples/spacing-and-sizes';
import { contentComponents } from './content';
import { SpecImage } from './spec-image';
import { LongContentTable } from '../foundation-samples/long-content';
import { ElevationExample, ElevationLevels, MotionCurves, ShadowTokens, SpringTokens } from '../foundation-samples/elevation-and-motion';
import { IconExample, IconMeanings, IconSizes } from '../foundation-samples/icons';

export const foundationsComponents: MDXComponents = {
  ...contentComponents,
  TokenTable,
  ColorSample,
  PaletteRamp,
  ColorFlow,
  LayeringModel,
  TypeScale,
  TypefaceSpecimen,
  TypeSample,
  SpacingRules,
  LayoutModes,
  SpaceScale,
  SizeScale,
  RadiusScale,
  LayoutGrid,
  SpacingNesting,
  GapRow,
  SpecImage,
  Figure,
  Badge,
  List,
  ListItem,
  Stack,
  LongContentTable,
  ElevationLevels, ElevationExample, MotionCurves, ShadowTokens, SpringTokens,
  IconSizes,
  IconMeanings,
  IconExample,
  DoDont,
  Do,
  Dont,
  Principles,
  Principle,
};
