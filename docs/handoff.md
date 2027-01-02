# Handoff: phase 1 (templates) and phase 2 (content)

The concept (`docs/concept.md`) says what the site is and why. This file says how the site is built and which decisions stand behind it. The phases are done; the parts that name a date or a version show the state of that day.

## Where we stand

- **Phase 0: done.** The site shell builds, deploys a preview per pull request and passes every check.
- **Phase 1: done.** Every template is on `main`, with the screenshot and Lighthouse checks.
- **Phase 2: done.** Guides, Foundations, Patterns, Getting started and a page for every component are on the site. See "Phase 2: content".
- **Phase 3: Experimental pages written.** Carousel, Code Block, Form, Inline Code, On This Page and Stepper have their four tabs. On design system 0.26 ("Design system 0.26").
- **Readability rework, package 1: done.** Text column, heading scale, section spacing and the content blocks Do and don’t, Variants, Anatomy and Measure. Accordion is the model page. See "Readability and content blocks".
- **Design system:** `@med-o/ui` and `@med-o/design-tokens`, installed from npm. The version is in `package.json`, and a release opens a pull request here.
- **Repos:**
  - Design system: https://github.com/ahmeeedo/medo-design_system, locally `~/Documents/GitHub/medo-design_system`.
  - Docs site: https://github.com/ahmeeedo/design.med-o.de (public), locally `C:\Programming\design.med-o.de\design.med-o.de`. This repo.

## Phase 1: what phase 2 builds on

### Pages and parts

| Page | Route | Source |
|---|---|---|
| Introduction | `/docs/overview/introduction` | `content/docs/overview/introduction.mdx` |
| Styling guide | `/docs/guides/styling` | `content/docs/guides/styling.mdx` |
| Form pattern | `/docs/patterns/form` | `content/docs/patterns/form.mdx` |
| Colors foundation, 4 tabs | `/docs/foundations/colors`, `…/guidelines`, `…/tokens`, `…/code` | `content/docs/foundations/colors/` |
| Button component, 4 tabs | `/docs/components/button`, `…/styling`, `…/code`, `…/accessibility` | `content/docs/components/button/` |
| Overview of an area | `/docs/components`, `/docs/foundations`, `/docs/guides`, `/docs/patterns` | `content/docs/<area>/index.mdx` |
| Changelog | `/docs/overview/changelog` | Both installed `CHANGELOG.md` files; search and filters in the URL |
| Home | `/` | `app/page.tsx` |
| Create | `/create` | `app/create/page.tsx`, the tool in `components/create/` |
| Color checker | `/colors`, `/colors/contrast` | `app/colors/` (the frame of both in `layout.tsx`), the tools in `components/colors/` |
| Preview of Create | `/create/preview` and `/docs/components/<page>/preview` | `app/create/preview/page.tsx`, `components/variants-preview.tsx`; not for search engines |

- **Screen reader tutorial** (design system 0.34, `components/a11y-blocks.tsx`, `screen-readers.ts`, `screen-reader-tabs.tsx`): the Accessibility tab of every component ends with “Test with a screen reader”. One tab per screen reader holds how to turn it on, only the keys and gestures its steps need, the steps and the report. The tab of the phone opens by itself on an iPhone or an Android phone. The steps come from the manifest, setup and keys from one file that the guide uses too.
- **Button is the model page of the content pass** (`content/docs/components/button/`): Anatomy, Measure, Variants, then “States” (`components/states.tsx`) and a section of its own for the Button Group. The Styling tab has one color table per variant. Done so: the groups Layout, Actions, Forms, Overlays, Feedback, Navigation and Data display. Accordion is older and has the same sections.
- **Sidebar at the edge** (`app/docs/docs.module.css`): the docs menu always stands at the left edge of the window. The column with its rail stands in the middle of the room next to it, at least 64 px (`space-16`) from the menu and from the rail, 96 px (`space-24`) between column and rail from 1920 px.
- **Docs layout** (`components/docs-page.tsx`): the hero, the tab list on tabbed pages, "On this page" (rail from 1440 px, disclosure below) and the Feedback section at the end of every page and tab.
- **Search** (`components/site-search.tsx`): Pagefind results grouped by area.
- **Page dates:** "Updated …" in the hero comes from git (`scripts/page-dates.mjs`, run before `dev` and `build`).

### How to add a page

- **Content:** a page without tabs is one file, `content/docs/<area>/<page>.mdx` (guides, patterns, overview). A component or foundation page is a folder with one file per tab; the first tab (`guidelines.mdx` or `overview.mdx`) holds the front matter, every other tab file sets `tab`. `components/docs-content.ts` checks the front matter per page type and fails the build on a wrong field.
- **Routes and MDX maps:** every docs area has its own route under `app/docs/<area>/` and its own MDX map in `components/mdx/<area>.tsx`. Read the header of `components/docs-route.ts` (how to add an area route) and of `components/mdx/base.tsx` (which map builds on which). Each map's header lists its authoring forms.
- **Component pages** have one route each: `app/docs/components/<page>/[[...tab]]/page.tsx`, which imports the page's library components from their subpath (`@med-o/ui/button`) and passes them on. The header of `components/component-route.tsx` has the file to copy; `npm run check:content` fails when a content folder has no route.
- **Content schema** (`components/content-schema.ts`): the required "##" sections per page type, in order. A missing or misplaced section fails the build.

| Type | Required sections |
|---|---|
| Guide | Goal · Steps · Examples · Pitfalls · Related |
| Pattern for one task (`type: task`) | Try it (a live example from `components/patterns/<page>.tsx`, with Show code) · When to use · Building it · Behavior · Content · Accessibility · Do and don’t · Related from the front matter |
| Pattern for a whole screen (`type: screen`) | Try it (`<ScreenExample>`: the page `/screens/<name>` from `components/screens/<name>.tsx` in a frame, desktop or phone, with Show code) · What it is made of · On a phone · Behavior · Do and don’t · Related from the front matter |
| Foundation | Overview: free, at least one · Guidelines: free sections, then Light and Dark · Do and don’t · Related · Tokens: from data · Code: CSS · Tailwind · JavaScript |
| Component | Guidelines: Overview · Layout · Content · Variants and states · Related (Playground from data) · Styling: Color · Typography · Structure · Sizes · Code: from data · Accessibility: Built in · Keyboard · For designers · For developers · Test results · Test with a screen reader |
| Overview | Free, at least one section |

- **Component data blocks** (`components/mdx/components.tsx`): `<Playground />`, `<UsageWhen />`, `<DoDont>`, `<A11yNotes />`, `<KeyboardTable />`, `<TestingStatus />`, `<ScreenReaderSteps />` and `<StorybookCard />` read the page's component from the `@med-o/ui` manifest. The front matter `status` and `storybookId` must match the manifest, or the build fails. A new component brings its Playground with its route; see the header of `components/component-route.tsx`.
- **Spec images:** SVGs under `public/spec/<page>/` whose colors are token variables, written as Markdown images (or `<SpecImage />`) with alt text that names the labeled parts. The page puts them inline (`components/mdx/spec-image.tsx`), so they follow Light, Dark and a custom brand. Any source works – a Figma export, a hand-drawn SVG: run `node scripts/spec-svg.mjs <file>` on it, which turns every color into its token and fails on a color it does not know (add that one to `COLORS` once). `npm run check:content` fails on a spec image with a raw color.
- **Diagrams of tokens are markup, not images:** the layering model on Colors is `<LayeringModel />` (`components/color-samples.tsx`) – real surfaces with their names as text, in Light and Dark.

### Decisions phase 2 follows

- **Tabs are routes** (`/docs/components/button/styling`): each tab has its own title, search entry and section anchors.
- **One route per docs area:** Next ships every client component in a route's modules on every page of that route, so each area loads only its own client code. **Components go one step further, one route per page:** a component page's Playground and examples are client code, and with one shared route every component page would load every component (12 more components took the Button page from 269 to 342 kB).
- **Figma first:** build only what an approved screen shows. Everything else is a design step, done in Figma before code.
- **Share pictures.** Every docs page and every tool has its own, drawn at build time (`app/og`). Home and the legal pages share `public/og.png` with the logo (`scripts/og-image.mjs`). Previous and next links stand at the end of every docs page (`components/page-nav.tsx`), in sidebar order.
- **No count badges on tabs:** nothing on a docs page is a count.
- **Foundation sections follow Figma:** Guidelines starts with free sections for the combinations, then Light and Dark, Do and don't, Related; Code has CSS, Tailwind, JavaScript.
- **Playground controls by kind:** 5 or more options are a Select, up to 4 a segmented group, a boolean a Switch. The controls and the screen reader steps come from the manifest, so Storybook and the site agree.
- **Live examples on Home load after the page** (`components/examples/lazy.tsx`): rendered in the HTML, Home loaded 337.5 kB of JavaScript.
- **Logos only where the brand's terms allow it** (`public/brands/README.md`); every other brand shows its name as text.
- **React Aria texts in en-US only** (`next.config.ts`): this saves 5 to 14 kB per page. A second site language needs its locale added there. The built-in texts of the library are English only for the same reason (`scripts/english-texts-loader.cjs`, about 3 kB per page): a German site removes that rule.
- **The theme switch is in the header** (`components/site-header.tsx`), on every page: the Theme Switch of the library as a Select (`variant="select"`). It keeps the choice under the key `theme`, which the site has always used (`components/theme.ts`); the Theme Script of the library applies it before the first paint, and `components/print-in-light.tsx` prints every page in Light. Between 768 and 1023 px "Give feedback" is an icon button so the actions fit. A language select, when it comes, goes next to it.
- **Pages without a sidebar center their column** (`Container`). Showcase and Updates are gone: nginx leads `/showcase` to Home and `/updates` to the Changelog.
- **Home is an intro and a wall of cards** (`app/page.tsx`, `components/examples/home-examples.tsx`, `home-cards.tsx`, `wall.tsx`): twelve cards built from parts of the library, in lanes of the same width (1 to 6 by the room the wall has), each card as high as its content and one gap below the card above it. The table takes two lanes at the top. Browsers do not pack cards this way yet (`display: grid-lanes` runs in Safari only), so the wall measures: the grid has rows of 2 px and a card spans as many as it is high; a `ResizeObserver` measures again when a card or the wall changes. Home shows the top of the wall (`cut`): it ends a little below a card that is whole, and cards that reach over that line fade out from their top, are inert and hidden from assistive technology. A link leads to Create, whose patterns are the same wall, whole (`tests/wall.spec.mts`).
- **Create** (`components/create/`): choices for Base color, Theme, fonts and radius on the left, a preview on the right, the code to copy in a dialog. What the preview shows (the device, a component instead of the patterns) stands behind the button “Preview”. The preview is a window on the ground of the site: in it the page is `surface-canvas` and the cards are `surface-default`, in the colors of the theme, and the site around it keeps its own look. In Dark the steps 900 and 950 of a base color carry little color, so the page of a product stays calm. The preview is a frame that shows `/create/preview` (the patterns) or `/docs/components/<page>/preview` (the variants of one component). The look goes to the frame as its `data-look` attribute, so nothing is stored and no messages are sent; the page in the frame reads it while it loads (`preview.tsx`). The header, sidebar and footer leave such a page out (`components/site-chrome.tsx`). The choice is kept under `create-theme` in localStorage. On a phone the choices open in a Bottom Sheet and the preview is as high as its content.
- **Every pair of Theme and Base color is checked at build time** (`components/create/theme-colors.ts`): all contrast pairs of the token package, in Light and Dark. The build stops when one fails, so Create has no failing state to show.
- **Color checker** (`components/colors/`): a theme from your own colors, and the contrast of two colors. `check.ts` measures every pair of text and background of the token package and the colors of controls and charts, in the browser; `advice.ts` works out the recommendations, each measured by the same check, so only what passes is offered. `tests/colors.spec.mts` holds both to it. A saved theme stays in the browser (`saved.ts`, key `medo-themes`) and appears in Create under “Your themes” with its own base color; deleted in Colors, it is gone from Create too.
- **Create takes the colors of an own theme as they are**: only a theme that passes can be saved, so Create still has no failing state. Its code has a block for Dark where the two modes differ.
- **The fonts of Create are hosted by the site** (`@fontsource/*`, Latin, weights 400 to 700) and load in the preview only.
- **Backdrop:** Home lays `gradient/aurora` over the page (`home.module.css`) with its two lights at the top, brand and sky; violet and pink further down are left out by `background-size`. The header is `translucent` on every page so the backdrop continues under it. No other page has a backdrop; a Foundations page for the gradient on the site would come with the token's docs.
- **The footer is the Site Footer of the library in its small form** (`components/site-footer.tsx`): the version and the license, then GitHub and the legal links. Docs pages end with the library’s Previous and next (`components/page-nav.tsx`). It renders after `<main>` through `PageMain`, so on docs pages it sits in the page column and the sidebar stays in place to the end (`app/docs/layout.tsx`).
- **The Carousel and the Avatar show pictures of our own** (`scripts/example-pictures.mjs`): nine covers of invented albums and a portrait, drawn from primitive color tokens before every build into `public/example-pictures/`.

### Checks

Every job of `.github/workflows/ci.yml` runs on every pull request. The nine required checks of `main` are `lint`, `samples`, `spelling`, `build`, `a11y`, `keyboard`, `budget`, `links` and `sitemap`. Add `screenshots` and `lighthouse` to the `main` ruleset once the pull request that adds them is merged.

A merge does not test the same files twice: when `main` has exactly the files the checks of the pull request passed on, the run on `main` is done in seconds and the deploy starts (`scripts/already-tested.mjs`; in every doubt all checks run). So update the branch of a pull request before the merge when `main` moved on. Every Monday all checks run on `main` anyway.

| Job | npm script | What it checks |
|---|---|---|
| `lint` | `npm run lint`, `npm run check:content` | ESLint, types, front matter, required sections, one route per component page, the writing rules (`check-blocks.mjs`), and the tokens the Styling tabs name against the CSS of the package (`check-tokens.mjs`) |
| `samples` | `npm run check:samples` | `ts` and `tsx` code samples in MDX type-check, and the code behind “Show code”. The script of the Theming guide passes every theme the Color checker recommends (`check-theming.mjs`) |
| `getting-started` | `npm run check:getting-started` | The code of Getting started builds in a new Next.js and a new Vite app |
| `spelling` | `npm run check:spelling` | US English with `cspell-words.txt` |
| `build` | `npm run build` | The static export and the search index |
| `a11y` | `npm run test:a11y` | axe (WCAG 2.2 AA) and hydration on every page, Light and Dark, 1440 and 390 px. Of the pages inside the preview of Create axe scans two, hydration opens all |
| `keyboard` | `npm run test:keyboard` | The keyboard path through header, search and menu; the reading measures (`tests/reading.spec.mts`) the spec images (`tests/spec-images.spec.mts`) and the examples of the patterns (`tests/patterns.spec.mts`) |
| `budget` | `npm run check:js-budget` | JavaScript per page (gzip): at most 283 kB for pages people read, 321 kB for pages with live components, 363 kB for the patterns in the preview of Create |
| `links` | `npm run check:links` | Every internal link reaches a file |
| `sitemap` | `npm run check:sitemap` | The sitemap lists every page and nothing else |
| `screenshots` | `npm run test:screenshots` | Every template page against its reference in `tests/screenshots/` |
| `lighthouse` | `npm run check:lighthouse` | Mobile Lighthouse on one page per template (`lighthouserc.json`) |

- **A changed screenshot:** run the workflow "Update screenshots" on your branch (Actions → Run workflow); it commits the new references to the branch. Check the images in the commit, then approve the waiting CI run on the pull request (or close and reopen it). References come from the Linux runner only. The version number on Home and the "Updated" date are masked, so a release alone changes no reference.
- **Hydration** (`tests/hydration.spec.mts`): a page fails when React logs a mismatch (#418, #423, #425), because the page then jumps and looks different without JavaScript.
- **axe exemption:** `tests/a11y.spec.mts` skips the contrast rule only on `[data-contrast-example]`, the don't samples that show a failing color pair on purpose. Every other rule still runs on them.
- **Lighthouse thresholds:** accessibility, best practices and SEO must score 100 and block the merge. Performance 95+ and LCP under 2.5 s only warn until the library `Image` shows a loaded image before hydration.

### JavaScript budget

There are three limits (`scripts/js-budget.mjs`): 283 kB gzip for pages people read, 321 kB for pages with live components and the screens of the patterns, 363 kB for the patterns in the preview of Create, where every card is a live example and the page loads only inside Create. React and Next.js are about 140 kB of it. What only some people open loads with the press or in idle time (`components/on-demand.ts`): the search, the menus of a phone and a tablet, the list of the theme select, the resources, the settings of a Playground and its Select. The last four took 20 to 30 kB from every page (Imprint 255 to 234, Button 290 to 257).

Why every component page has a route of its own, measured before phase 2:

| Setup | Button page | Imprint |
|---|---|---|
| Phase 1 | 268.7 kB | 249.7 kB |
| 12 more components in the shared components map | 342 kB | – |
| The whole library on another route | 290 kB | 258 kB |

The site shell (React, Next, header, search, theme switch) loads about 271 kB, and React Aria's basics for Select, Dialog and Popover are most of the library part. Turbopack merges modules into blocks that all routes share, so every component on the site adds a little to every page; turning that off (`turbopackScopeHoisting: false`) costs 28 kB on every page, and the chunking options and `optimizePackageImports` did not help. Measure every new route and every live example before you merge it.

## Phase 2: content

### State on 2026-12-13

| Area | Done | Left |
|---|---|---|
| Guides | Theming, Languages, Styling, Versioning & support, Screen reader testing | – |
| Components | All 44 Beta pages, Button and the 6 Experimental components (Carousel, Code block, Form, Inline code, On this page, Stepper) | – |
| Foundations | Colors, Typography, Spacing & sizes, Elevation & motion, Icons (four tabs each); Accessibility, Content, Long content, Mobile (one page each) | – |
| Patterns | Eight tasks (Form, Multi-step form, Save changes, Search, Filter a list, Delete, Give feedback, Loading, empty and error) and four screens (Sign in, Settings, Orders, Checkout) | – |
| Overview | Introduction, Getting started, For designers, Component status, Changelog, Migration, Contributing, Roadmap | – |
| Overviews | `/docs/components`, `/docs/foundations`, `/docs/guides`, `/docs/patterns` | – |

`order` in the front matter follows the docs tree of the concept, groups in order and alphabetical inside a group: Container 1, Divider 2, Grid 3, Stack 4, Button 5, Copy Button 6, Icon Button 7, Link 8, Menu 9, Theme Switch 10, Toggle Button 11, Checkbox 12, Choice Card 13, Code Field 14, Color Field 15, Combobox 16, Date & Time 17, Form 18, Listbox 19, Number Field 20, Radio 21, Search 22, Select 23, Slider 24, Switch 25, Text Field 26, Upload 27, Alert Dialog 28, Bottom Sheet 29, Dialog 30, Drawer 31, Popover 32, Tooltip 33, Alert 34, Badge 35, Empty State 36, Progress 37, Toast 38, Breadcrumbs 39, Navigation 40, On This Page 41, Pagination 42, Site Footer 43, Stepper 44, Tabs 45, Accordion 46, Avatar 47, Bulk Action Bar 48, Card 49, Carousel 50, Code Block 51, Color Swatch 52, Image & Media 53, Inline Code 54, Key 55, List 56, List View 57, Note 58, Person 59, Rating 60, Statistics 61, Table 62, Tag 63.

How the component pages are built, different from the plan below:

- **No design system pull request per group.** The Playground shows the manifest's choice and on/off controls as they are; a route narrows them with `playground.controls`. Text, number and object controls stay in Storybook.
- **Compositions get a stage.** A component that is not complete with a label (Menu, Alert, Toast, the layout components) has `playground.tsx` next to its route: a client component that renders the composition from the control values. Examples that need state or handlers are in `examples.tsx`. The header of `components/component-route.tsx` has the forms; Menu is the page to copy.
- **No spec images yet.** Anatomy shows a live example with a list of its parts. An export from Figma can replace it later (`node scripts/spec-svg.mjs <file>`).
- **Budget: why every page grew.** Turbopack removes unused exports per module across the whole app. While StaticTable and Table shared one module, the first page with an interactive Table (Empty State, then Table) put the React Aria grid into every page that shows a StaticTable – guides, foundations, the Accessibility tab of every component: +20 kB each (measured by adding the component groups one at a time). Design system 0.24 moves StaticTable into its own module (`@med-o/ui/static-table`); measured with that build: guides 268, Button 271, the largest page Date & Time 309.5 kB.
- **Rule from that:** a library module that the site shell or the MDX maps use must not export a heavy component next to a light one. The same pattern, smaller, sits in Navigation (SiteHeader with AppHeader, SideNav, TabBar) and Dialog (with Alert Dialog): about 3 kB together today.
- **Date & Time loads its Playground and examples after the page** (`app/docs/components/date-and-time/[[...tab]]/lazy.tsx`), as Home does: its fields, pickers and calendars are about 40 kB of their own code. Measured with 0.24: 273.5 kB instead of 309.5 (decided 2026-12-12). Tokens is one page too: it explains the names, and the tables stay with their foundation. Loading only the range examples later made it larger (313.5), because the pickers share their modules. A later page over the limit takes the same way.
- **Tried, did not help:** webpack (`next build --webpack`, every page about 372 kB), `turbopackChunking` with a lower request cost or smaller chunks (same or up to 12 kB more, from the extra requests), `turbopackScopeHoisting: false` (+10 kB), `turbopackModuleFragments` (the build fails), subpath imports instead of `@med-o/ui` in the shared files (no change: the package is side-effect free).

- **Foundations without tokens are one page.** Accessibility, Content, Long content and Mobile have no tokens, so Tokens and Code would stay empty: they are `type: rules` pages in the foundations area (`content/docs/foundations/<page>.mdx`), served by the same route (decided 2026-12-12).
- **TokenTable lists every token group:** color groups with swatches, the others as Token · Value · Usage (`components/token-tables.tsx`); `only` narrows a group. Shadows and springs have their own tables on Elevation & motion (`ShadowTokens`, `SpringTokens`), because their values are long lists and curves.
- **Foundation samples are server components** in `components/foundation-samples/<page>.tsx`, registered in the foundations map; the only client sample is the motion demo (`elevation-and-motion-demo.tsx`), which plays when pressed. Measured: every foundation page 270.3 kB.

Design system 0.25 is in: the imports of Alert Dialog and the app navigation use their own paths, the toast offset workaround is gone, and the texts follow the fixes (Toast width, Text Field read-only focus, Slider hit area, Upload, the names of multiple Select and Combobox fields). A multiple Select and Combobox start with several values again. Measured with 0.25: imprint 255.8 kB (was 260.1), guides 266, the largest page Table 293.5.

Open, found while writing the pages:

- Fixed: the sidebar shows the components in seven groups that open (see "Readability and content blocks").
- Fixed in 0.26: content tables stack at 390 px instead of breaking words mid-word.
- Fixed: `<KeyboardTable focus={false} />` says "… takes no focus; Tab moves past it." on the pages of components that take no focus (Avatar, Badge, Container, Grid, List, Progress, Stack). The manifest has no field for it, so the page says it; keys in the manifest together with `focus={false}` fail the build.
- Fixed: the example frame is the default surface with a border, so a neutral Badge and a disabled, selected Toggle Button show on it without a panel of their own.
- Fixed: the Playground hides a control that has no effect. The manifest does not carry the story's argTypes `if`, so the route names it in the same form (`playground.when`; Badge: icon while dot is off, Link: size and arrow for standalone). Moving `if` into the manifest would let the routes drop it. A controlled state (`isSelected`, `isOpen`, `isExpanded`) gets the component's handler from the Playground and stays live; no page shows one yet (Toggle Button leaves `isSelected` out).
- Screen reader steps in the manifest name headings of the Storybook page; on the site they need the wording of the Playground.
- Design system, fixed in 0.25 (the pages follow it): the toast offset and the fourth toast, the invalid border on hover (Checkbox, Radio, Text Field, Select, Combobox), Switch `aria-busy`, the multiple Combobox styles and its Bottom Sheet with static children, the name of a multiple Select or Combobox (`label-content-name-mismatch`), Upload `isRequired`, the Text Field read-only focus, the Slider hit area. Fixed in 0.26: `formatShortcut` from `@med-o/ui/tooltip`, the Combobox `aria-busy` while loading, the Dialog description in its sheet form, the disabled colors. Still open: in en-US a 12-hour time renders differently on the server and in the browser, so hydration fails (the Date & Time page uses 24 hours); React Aria sets `z-index: 100000` on popovers, so their layer tokens do not apply. Fixed in 0.26 as well: every token has a description, so the Usage column of the token tables is filled.
- Manifest, fixed in 0.25: the screen reader steps lead through the Playground only, and the notes that described the code wrongly match it now.
- Fixed: the Experimental components have their pages; Multi-step form and the guides can link to them instead of Storybook.
- The Playground takes language names in capitals (TSX, CSS, JSON) and hides an empty control bar (Form, Inline code).
- Code block highlights its samples on the server: its route wraps the page in a provider (`CodeBlockSamples`) that passes the tokens to the client examples.

### Design system 0.26

Design system 0.26 is in, and the texts follow it: the sheet form of Dialog links its description, the upload percent follows the language ("67%"), English placeholders have no space before the ellipsis and German ones do, content tables stack below 640 px, List View, Slider, Upload and Accordion use the disabled colors instead of 50 % opacity, an image shows before hydration with a blurred preview behind it, and Carousel autoplay waits for Play under reduced motion. The a11y spec no longer needs the code block as its example for waiting on hydration.

Not on the pages yet: `formatShortcut` from `@med-o/ui/tooltip`, Alert Dialog `errorMessage`, Combobox `aria-busy` while loading. `formatShortcut` and `errorMessage` are on the Code tabs of Tooltip and Alert Dialog now.

### Readability and content blocks

State on 2026-12-20. The pages read in one way and repeat their parts in one form. `npm run check:content` (`scripts/check-blocks.mjs`) fails on a block built by hand.

- **Reading measures** (`app/docs/docs.module.css`, `components/page-title.tsx`): paragraphs, lists and headings end at 680 px (`container-prose`); examples, tables, code and images keep the column. Sections stand 64 px apart and an h3 40 px below the text before it, on a phone too (from design system 0.34). Every page type has the same title, `PageTitle`: `display-lg`, `display-md` below 640 px. The heading scale comes from `medo-prose` in the design system.
- **Example frame** (`components/component-example.tsx`): the default surface with a border, like the Playground stage. An example paints no surface of its own; `surface="subtle"` is for what only shows on the subtle surface.
- **Do and don’t** (`components/do-dont.tsx`): `<DoDont>` with `<Do caption>` and `<Dont caption>`, once per Guidelines tab. On a component page the rules below the pair come from the manifest; other pages pass `rules={{ do, dont }}`. Six pages have the lists without a pair: Bulk Action Bar, Container, Dialog, Drawer, Menu, Toast.
- **Variants** (`components/variants.tsx`): `<Variants>` with one `<Variant title body>` each. `layout="full"` for components that need the width; the default puts the example in a 320 px column beside the text.
- **Spec images from the live component** (`components/spec/`): `<Anatomy>` puts numbered markers on the parts and lists them below; `<Measure>` draws a size, a gap or a padding with the measured pixels and the token. Both find their parts by CSS selector inside the example and follow Light, Dark and the brand. A selector whose part is not rendered, or a token whose value is not the measured one, sets `data-spec-problem` and logs an error; `tests/spec-images.spec.mts` opens every page with a spec image and fails on it.
- **How to write an anatomy:** give the example a fixed width of at most 400 px (`inlineSize`, not `flexBasis`), so the image fits the 680 px column of a laptop, pass it as the child of `<Anatomy label parts>`, and choose `side` so the markers do not cross. `label` says what the picture shows; the list below carries the names. For sizes and distances add `<Measure label lines>` and a table "Element · Distance · Token" – numbers go into the table, not into list items. `content/docs/components/accordion/guidelines.mdx` is the model.
- **Tables** (`components/table-kind.ts`): a table whose header row is a known kind (Element · Text style · Rule; Size · … · Use for; Element · Property · Token; Element · Distance · Token; Key · Action) has fixed column widths, the same on every page. Inline code in a table cell shows in code type without the chip (design system 0.28), so every token name in a table looks alike.
- **Motion of elements** (design system 0.30): only the element itself moves, never the content. On the site the one own piece is the marker of the page tabs (`components/docs-tabs.tsx`): every tab is a route and the tab list is built anew, so the list notes where its marker was and the next one starts there and slides to its place with the library's spring.
- **Phone: the bar at the bottom** (`components/site-header.tsx`, `components/site-sheets.tsx`, `components/outline-store.ts`): below 768 px the header keeps the logo and the theme switch (`compactMenu={false}`), and the library's floating Bottom tab bar holds Menu, Search and, on docs pages, On this page. It leaves while the page scrolls down. Menu opens a sheet with what the mobile menu held (page links, Contents | Resources, Give feedback); On this page opens the sections that the page's outline publishes, and is disabled on a page without sections. The sheets load with the first press. The disclosure under the hero shows from 768 to 1279 px only.
- **Playground** (`components/playground.tsx`): the bar shows the main choice (the `variant`, or else the first choice) and "More settings", which opens the other controls in a Popover below the bar; without room below, the Playground first moves to the top of the window. Below 640 px there is one button "Settings" and the Popover is a Bottom Sheet with every choice as a Select. The code for the current settings follows as a CodeBlock of its own, with its imports and real content. It comes from `components/playground-samples.tsx`, where every component page has one entry; the build fails without it, and `check:samples` type-checks it with every setting.
- **Playground settings and URL:** labels and option names come from the manifest. The settings that differ from the default are in the query (`?size=lg&isPending=true`), so a link opens the same state; Reset clears all of them. The Popover with the settings is a file of its own (`components/playground-settings.tsx`) and loads with the first press.
- **Code tab** (`components/api-blocks.tsx`, design system 0.32): `<ImportCode />`, `<PartsTable />` and `<PropsTables />` render the manifest's `parts`, which the package reads from its types. Usage and Notes are written per page in `code.mdx`: the smallest working example first, then the typical cases. Notes hold what a developer needs beyond accessibility; “Development recommendations” on the Accessibility tab keeps the accessibility points only.
- **Show code** (`scripts/example-code.mjs`, `components/example-frames.ts`, `components/show-code.tsx`): every `<Example>` and `<Variant>` of a Guidelines tab has a button that opens its code. The script collects the code before each build from the MDX and the route's files, with the imports, constants and helpers it uses, and writes `public/example-code/<page>.json` (not in git). The page loads the file with the first press. `noCode` on a block leaves the button out, for a drawing such as the page models of Container.
- **Token cells** (`components/token-cell.tsx`, `components/token-name.tsx`): on component pages a table cell with only a token name shows the color of a color token and copies `var(--medo-…)` on click.
- **Bundle sizes** on Getting started are facts (`{facts.sizeButton}`) from the size check of the package.
- **Facts about the packages** (`scripts/facts.mjs`, `components/facts.ts`): version, components per status, built-in texts, text classes, tokens and releases are never typed by hand. A page writes `{facts.version}`, also in inline code and code blocks; the build puts the value in. The script lists every name. `npm run check:content` fails on a typed 0.x.y version.
- **Install command** (`components/install.tsx`): `<Install packages="@med-o/ui" />` shows npm, pnpm and yarn in tabs, the same on every page.
- **One home per rule:** the position and order of buttons is a table on the Button page; Form, Multi-step form, Alert, Empty State and Card link to it or repeat it in the same words. Select says what opens on a phone, Listbox follows it.
- **Plain punctuation** (`scripts/check-blocks.mjs`, rule on the Content page under Punctuation): the text of the pages uses no middle dot as a separator, no dash as a pause, and no arrow, check mark or emoji characters. A measure with its token reads “48 px (`space-12`)”, a key is named in words (“Left arrow”). `npm run check:content` fails on these marks outside code samples, inline code and texts in “…” that quote an interface as it is; a range between numbers keeps its en dash. The check reads the MDX pages only. Texts in `app/` and `components/` follow the same rule by hand, and the texts that come from the design system (prop descriptions, usage rules, accessibility notes) follow it from the release after 0.28.
- **Sidebar groups:** a component page names its `group` in the front matter (Layout, Actions, Forms, Overlays, Feedback, Navigation, Data display). The pages of a group follow each other in `order`. In the sidebar each group is a `NavGroup` on the second level of Components (`components/docs-nav.tsx`): the group of the current page is open, the others open on a click, and the filter opens the groups with a match. Known gap until the next design system release: a page reached from outside the sidebar (Previous and next, search) marks its group but does not open it.
- **Overview of an area** (`content/docs/<area>/index.mdx`, `components/area-route.tsx`, `components/area-overview.tsx`): `index.mdx` with `order: 0` is the page at `/docs/<area>` and stands first in the sidebar as “All components”. Its cards come from the content files, so a new page appears by itself.
- **Pictures of the components** (`components/component-previews.tsx`, `scripts/previews.mjs`): every component page needs one entry; the build fails without it. The script renders it before every build with the installed package in jsdom and keeps only the HTML (`generated/previews.json`), so a picture always shows the current look and costs no JavaScript. Overlays are rendered open, and `part` names the element to keep.
- **Tables from the packages:** Component status (`components/status-table.tsx`) and Migration (`components/migration-steps.tsx`) are generated from the manifest and the changelogs. A breaking change without an “Update:” sentence shows up on Migration at once.
- **Redirects** are the `rewrite` lines in `nginx.conf`. `scripts/serve-out.mjs` reads them from there, and the security headers with them, so the tests follow the same rules and run under the same Content Security Policy (`tests/csp.spec.mts`). Links on the site go to the page itself, never to a redirect (`check:links`).
- **Positioning:** one sentence everywhere, “An open-source design system for digital products: tokens, styles and React components.” It stands on Home, on the Introduction and in `components/site-metadata.ts`.
- **Pictures of open overlays** (`scripts/overlay-pictures.mjs`, `components/component-picture.tsx`): the examples of Alert Dialog, Dialog, Drawer, Bottom Sheet, Menu, Popover, Toast and Tooltip are triggers, so before every build the script mounts each example in jsdom, presses its trigger and keeps the HTML of what opens. The example frame shows it above the live trigger. The Playground has a picture for every setting that changes the look (`public/playground-pictures/`, loaded with the first change). A new overlay page is one line in `PAGES`; an example that opens nothing fails the build.
- **Examples lead nowhere** (`components/example-sandbox.tsx`): a link in an example, or in what it opens, is cancelled.
- **Headings are links** (`components/heading.tsx`, `components/heading-links.tsx`): every `##` and `###` has an id, and a click copies its address. A block that renders a heading uses `<Heading level id>`.
- **Search** (`components/site-search.tsx`): results keep the order of Pagefind, one per page, with the area as a label. `keywords` in the front matter are the other names of a page (“dropdown” for Select). A result opens at the section that matches. The dialog loads in the browser's idle time, not with the page.
- **Focus and position** (`components/route-focus.tsx`, `components/docs-nav.tsx`, `app/providers.tsx`): after a page change the focus goes to the title, after a tab change it stays on the tab and the page does not move. The sidebar keeps its place and brings a hidden current page into view.
- **Print** (`app/print.css`): text and examples without the frame of the site, always in Light.
- **Related pages** (`components/related-pages.tsx`): `related` in the front matter gives a page cards at its end. A page that says why something is related writes its own “## Related”; both at once stop the build.
- **Principles** (`components/principles.tsx`): the first block of a foundation's Overview tab, `<Principles>` with `<Principle title>`.
- **After a release** an open page asks for scripts that are gone. `components/fresh-page.ts` loads it again, once; where that does not help, `app/error.tsx` and `app/global-error.tsx` say so in the look of the site.
- **Generated files:** `npm run generate` writes everything in `generated/`, `public/example-code/` and `public/playground-pictures/`; it runs before `dev` and `build`.
- **Breakpoints in em** (from design system 0.33): media queries are written in em (`40em` for 640 px), container queries in rem, in the library and in the CSS of this site. With a larger font in the browser the layout for smaller screens starts earlier. Check it with a default font size of 24 px at 1280, 900 and 390 px: nothing may scroll sideways.
- **Playground controls** stand on a grid and stack on a phone. A drawn spec image (`<SpecImage>`) keeps at least 640 px and scrolls in a narrower column.
- **Content rule for lists:** at most 25 words and two code terms per item. The check prints how many items are longer and in which files; the Accordion pages have none. Shortening them is the content pass over all component pages.
- **When to use and when not to use** show checks and crosses, on component pages (`UsageWhen`) and on patterns.
- **Open:** the content pass over the other 47 component pages, with Button as the second model page; pairs for the six pages without one; section names on the Accessibility tab.

### The plan from phase 1

Starts when the phase 1 templates are approved.

Goal: every foundation, guide and pattern page and every Stable and Beta component page lives on the site, on the approved templates. Gate: all pages are on dev-design.med-o.de, all checks are green, and you have approved each batch.

### Scope

| Area | Pages | Source today |
|---|---|---|
| Overview | Getting started (Introduction and Changelog exist after phase 1) | New text |
| Guides | Theming, Languages, Versioning & support (with Component status), Screen reader testing (Styling exists) | `apps/storybook/src/guides/*.mdx` |
| Foundations | Typography, Spacing & sizes, Elevation & motion, Icons, Accessibility, Content, Long content (Colors exists) | `apps/storybook/src/foundations/*.mdx` |
| Patterns | Account, Multi-step form, Search, Delete (Form exists) | `apps/storybook/src/patterns/*` |
| Components | 41 Beta components (Button, the only Stable one, exists) | Stories and their `medo` parameters, through the manifest |

The 44 Beta components by group: Layout 4 (Container, Divider, Grid, Stack) · Actions 4 (Icon Button, Link, Menu, Toggle Button) · Forms 12 (Checkbox, Combobox, Date & Time, Listbox, Number Field, Radio, Search, Select, Slider, Switch, Text Field, Upload) · Overlays 6 (Alert Dialog, Bottom Sheet, Dialog, Drawer, Popover, Tooltip) · Feedback 5 (Alert, Badge, Empty State, Progress, Toast) · Navigation 4 (Breadcrumbs, Navigation, Pagination, Tabs) · Data display 9 (Accordion, Avatar, Bulk Action Bar, Card, Image & Media, List, List View, Table, Tag).

Not in phase 2: the Experimental components – they got their pages in phase 3. The Experimental Quick search trigger is part of the Search page.

### Where each part of a page comes from

Nothing is written twice. Data that Storybook shows as well stays in the stories and reaches the site through the manifest; text only the site needs lives in MDX here.

| Part | Source |
|---|---|
| Hero: status, Storybook link, "Updated …" | Manifest (status, Storybook id), git |
| Playground | The component from `@med-o/ui` with the docs controls from the manifest |
| When, when not, do, don't | `medo.usage` in the stories → manifest |
| Keyboard, notes, screen reader steps and results | `medo.a11y` in the stories → manifest |
| Classes and states (Styling tab) | `medo.styling` in the stories → manifest, shown by `<ClassesAndStates />`; what a state means is written once in `components/styling-blocks.tsx` |
| Tokens per element (Styling tab: color, typography, structure) | MDX. `scripts/check-tokens.mjs` compares them with the component CSS in both directions |
| Anatomy and spacing images | Exported as SVG from the component's documentation frame in the Figma library, under `public/spec/<page>/` |
| Formatting, content rules, variants in detail, pattern and guide text | MDX in this repo |
| Token tables (foundations) | `@med-o/design-tokens` (`dist/docs`) |

### Order

Agree on each batch before you build it. Each batch is one pull request here; component batches need one in the design system first.

1. **Guides** (4 pages, text only): fastest proof that the migration flow works.
2. **Foundations** (7 pages): token tables from the package; Icons reads the icon list from lucide and the docs Figma page.
3. **Patterns** (4 pages): linked components with their status.
4. **Getting started.**
5. **Components**, by Storybook group: Actions, Forms, Overlays, Feedback, Navigation, Data display, Layout. Per group:
   - Design system pull request: docs controls for each Playground, screen reader steps rewritten for the Playground (like Button in phase 1), Figma link per component, token data in the manifest, a changeset.
   - Docs pull request: the pages, the exported SVGs, the MDX text, and each component in the Playground.

Per page, before it counts as done:

- Required sections of its type present (the content schema fails the build otherwise).
- Writing rules from the concept: US English, sentence case, one rule per sentence with its reason, numbers where a decision needs them.
- Code samples type-check; links resolve; cspell passes.
- axe and hydration in Light and Dark; a screenshot reference for each new template page.
- It appears in the sidebar and in search, with its token names and props.

### What phase 1 learned

- **The budget was close to its limit.** The largest pages were at 266 to 269 kB of 270; it is 300 now, with one route per component page (see "JavaScript budget"). A page that needs more waits for a fix first, or the budget is raised on purpose, never by accident.
- **Design steps that wait for Figma:**
  - a designed Open Graph image;
  - mobile frames for guides, patterns and foundations;
  - "Before you update" and a version range filter on the Changelog;
  - an npm trademark notice.

### Checks to add in phase 2

- A check that every page in the docs tree exists and every Beta or Stable component in the manifest has a page.
- The JavaScript budget stays at 300 kB per page; see "JavaScript budget".

### Design system work phase 2 needs

- Manifest: token data per class, Figma link per component, docs controls per Playground.
- Screen reader steps for the Playground in every Beta component's stories (41 files).

Open issues, filed in the design system repo, grouped by what they block:

- **Budget:**
  - Library modules import components they render only in some cases.
  - `StaticTable` and `CodeBlockTabs` in their own modules, `Card` server-safe.
- **Performance:** `Image` hides a loaded image until hydration (LCP).
- **Layout and mobile:**
  - Fixed in 0.26: tables stack below 640 px.
  - `OnThisPage`: the rail does not mark the last sections on short pages, has no max height, and the disclosure is full width.
  - `SiteHeader`: compact logo width and the missing divider in the fullscreen menu.
  - `Card` breaks the native mobile `Select`.
- **Match with the docs Figma:**
  - Tab labels with `href` are underlined.
  - `medo-prose` body text color differs from the docs Figma.
  - `Highlight` has no brand tone.
- **Behavior before hydration:**
  - Tag fades in on insert under reduced motion.
  - Fixed in 0.26: a scrolling code block is focusable before hydration.
  - `aria-keyshortcuts` only after hydration.
- **Data:**
  - Token docs without group usage (fixed in 0.26: every token has a description).
  - No "last updated" per component in the manifest.
  - Button stories and Figma differ in the Playground (icon, label).
- **Small component gaps:** swatch, card tile and media slot, compare handle, 48 px icon tile, avatar tone, list view current row, example frame.

### Decisions to make

| Question | Proposal |
|---|---|
| Experimental components | Done in phase 3: each has its four tabs and an "Experimental" badge. |
| Alert Dialog | A page of its own since design system 0.36, as in Storybook. |
| Storybook MDX pages after the move | Stay until the launch; in phase 3 each one becomes a short page that links to the new one. |
| Spec images | SVGs with token colors, inlined: `scripts/spec-svg.mjs` converts any export, the check keeps raw colors out. Diagrams of tokens are markup. |

## Figma

File "design.med-o.de", fileKey `6WcUGc3kLpyziny4HLXmep`: https://www.figma.com/design/6WcUGc3kLpyziny4HLXmep/design.med-o.de
Library "med.o Design System", fileKey `vOTfMtcpCwAJjuSZUkfpfj`: https://www.figma.com/design/vOTfMtcpCwAJjuSZUkfpfj/med.o-Design-System

Open a node with `?node-id=` and the id with `-` instead of `:` (e.g. `106-3625`).

### Approved screens

| Page | Node IDs |
|---|---|
| Header, sidebar, docs layout | Page "Design · Header & menu": Desktop default `11:1204`, menu open `11:1443`, filter `11:1716`, tablet drawer `11:1916`, mobile `11:2119`, mobile menu `11:2210`, mobile pages menu `79:4133` |
| Home | Page "Explorations · Home hero": Desktop App `37:2288`, E-Commerce `55:4578`, Lifestyle `55:5594`, Mobile `78:2827`; example cards "Home/Example · …" |
| Component page (Button) | Guidelines `106:3625`, Styling `107:1276`, Code `107:1984`, Accessibility `107:2591`; mobile `121:2152`, `122:2516`, `122:3095`, `122:3494` |
| Foundation (Colors) | Overview `132:4269`, Guidelines `132:4909`, Tokens `134:4781`, Code `132:5669` |
| Pattern (Form) | `127:3266` |
| Guide (Styling) | `128:3744` |
| Changelog | All releases `145:5698`, filtered `145:6568`, no results `145:6977` |

### Site components (docs file only, not in the library)

| Component | Node | In code |
|---|---|---|
| Site/Header | `10:2250` | `SiteHeader` from `@med-o/ui` (`components/site-header.tsx`) |
| Site/Sidebar (one variant per docs area) | `123:4710` | `NavList variant="sidebar"` from `@med-o/ui` (`components/docs-nav.tsx`) |
| Site/Footer | `76:3950` | Site shell (`components/site-footer.tsx`) |
| Site/Page header (Type Component / Foundation / None, Tab, Layout) | `104:2063` | Hero and tab list (`components/docs-hero.tsx`, `components/docs-tabs.tsx`) |
| Site/Feedback | `120:3529` | Link to a prefilled GitHub issue (`components/feedback-section.tsx`) |
| Site/Card link | `116:2175` | Card with one external link (`components/storybook-card.tsx`) |
| Site/Release (in the Changelog screen) | `145:5698` | One framed box per version (`components/release.tsx`) |
| Spec/Marker, Spec/Redline | `104:2077`, `104:2091` | Inside the exported spec images (SVG) |
| Code samples for the guides | `123:3038`, `123:3071`, `123:3104`, `131:4437`, `131:4476` | Real code in MDX, shown with `CodeBlock` |

## Rules the designs follow

- **Hero** on every docs page: category line (plain text, no links), title, excerpt, status (components only), "Updated …" from git, one external link (Storybook on component pages, Figma on foundation pages). No breadcrumbs.
- **Tabs:** components Guidelines · Styling · Code · Accessibility; foundations Overview · Guidelines · Tokens · Code; patterns and guides have none. Every tab ends with Feedback. No count badges. The tab labels show an underline today; that is a known library bug, not the design.
- **Code tab** of a component: Import, Parts, Usage, Props, Notes, then the card that opens Storybook. Import, Parts and Props come from the manifest, so nobody writes a prop twice.
- **Changelog:** one framed box per version; groups New · Improved · Fixed; per change the text and on the right "Breaking" plus the package. Category and "Breaking" come from the changeset text ("New: …", "**Breaking:**"), read by `components/changelog.ts`.
- **Mobile (< 640 px):** tables stack, one block per row (the library does not do this yet; see the open issues). "On this page" becomes a disclosure button under the hero, the tab list scrolls sideways, `Site/Page header` and `Site/Feedback` use their Mobile layout.
- **Screen reader steps** on the Accessibility tab lead through the Playground (Icon, Pending, Disabled), so the same steps work for every component.
