/**
 * Create a theme: the settings in a card at the left, what comes out of them in cards at the right. When a color does
 * not pass, our recommendations come first, and the one that is chosen shows in all cards below: the steps, the
 * components in Light and Dark, what was checked, what still fails, and what is good to know although no rule asks.
 * On a phone the cards stand in one column, and saving comes after the recommendations: people choose first. The form
 * is therefore written twice, in the card of the settings and as a card of its own, and the width shows one of them.
 * The fields and the verdict follow every key and every move of a pointer at once. The cards below are many
 * components, so they follow as fast as the browser can draw them.
 */
'use client';

import dynamic from 'next/dynamic';
import { memo, useCallback, useDeferredValue, useMemo, useRef, useState } from 'react';
import { Check, Lightbulb, Save, Square, Undo2, X } from 'lucide-react';
import { Alert, Badge, Button, Card, ColorSwatch, Link, Option, Select, TextField } from '@med-o/ui';
import { StaticTable } from '@med-o/ui/static-table';
import { choose } from '../create/chosen';
import { GRAYS, STEPS } from '../create/theme';
import { advise, hints } from './advice';
import { LARGE, brandSteps, check, graySteps, isHex, type Choice, type Mode, type Pair, type Result, type Rules, type SavedTheme, type Tokens } from './check';
import { ColorInput } from './color-input';
import { Explained } from './explained';
import { Sample, VISIONS, VisionFilters, type Seen } from './sample';
import { useKept } from './kept';
import { remove, save, useSaved } from './saved';
import { Spoken } from './spoken';
import { Ways, varsOf } from './ways';
import styles from './colors.module.css';

/** Loads when there is a saved theme to show. */
const SavedThemes = dynamic(() => import('./saved-themes').then((each) => each.SavedThemes), { ssr: false });

const OWN = 'own';
const Dot = ({ color }: { color: string }) => <ColorSwatch color={color} size="xs" shape="circle" aria-hidden="true" />;
export const ratio = (value: number) => `${value.toFixed(2)} : 1`;
const MODES = { light: 'Light', dark: 'Dark' } as const;

/** The pairs in the words of a product, so a failure says where people would meet it. */
const TEXT: Record<string, string> = {
  'text/primary': 'Main text',
  'text/secondary': 'Quiet text',
  'text/brand': 'A link',
  'text/brand-hover': 'A link under the pointer',
  'text/brand-pressed': 'A pressed link',
  'text/danger': 'An error message',
  'text/on-brand': 'A heading',
  'text/on-brand-secondary': 'Smaller text',
  'text/on-action': 'The label',
  'text/on-control': 'The check',
  'text/inverse': 'Text',
  'text/inverse-secondary': 'Quiet text',
  'action/control': 'A checked box or an active switch',
  'border/strong': 'The edge of a field',
  'action/toggle-off': 'An inactive switch',
  'data/1': 'The main color of a chart',
  'data/muted': 'A quiet bar of a chart',
  'data/strong': 'The strongest bar of a chart',
  'data/rating': 'A star of a rating',
};
const SURFACE: Record<string, string> = {
  'surface/canvas': 'on the page',
  'surface/default': 'on a card',
  'surface/raised': 'in a menu or a dialog',
  'surface/subtle': 'on a quiet area',
  'surface/brand-subtle': 'on a light area in your color',
  'surface/brand-muted': 'on a selected area',
  'surface/brand-bold': 'on a bold area in your color',
  'surface/inverse': 'in a tooltip',
  'action/control': 'in a checkbox',
  'action/control-hover': 'in a checkbox under the pointer',
  'action/control-pressed': 'on a pressed day of a calendar',
  'action/primary': 'of the main button',
  'action/primary-hover': 'of the main button under the pointer',
  'action/primary-pressed': 'of the pressed main button',
};
const where = (pair: Pair) => `${TEXT[pair.text] ?? (pair.text.startsWith('code/') ? 'Code' : pair.text.startsWith('data/') ? 'A color of a chart' : pair.text)} ${SURFACE[pair.surface] ?? `on ${pair.surface}`}`;

const Verdict = ({ pass, large }: { pass: boolean; large?: boolean }) => (
  <Badge size="sm" tone={pass ? 'success' : large ? 'warning' : 'danger'} icon={pass ? <Check /> : <X />}>
    {pass ? 'Passes' : large ? 'Large text only' : 'Fails'}
  </Badge>
);

function Steps({ title, text, colors, own }: { title: string; text: string; colors: string[]; own?: number }) {
  return (
    <div className="medo-stack medo-gap-inline">
      <h3 className="medo-text-label-md-strong">{title}</h3>
      <p className="medo-text-body-sm medo-text-secondary">{text}</p>
      <ol className={styles.steps}>
        {colors.map((color, i) => (
          <li key={STEPS[i]} data-own={STEPS[i] === own || undefined}>
            <ColorSwatch layout="stacked" color={color} label={String(STEPS[i])} value={color.toUpperCase()} allowsCopying />
          </li>
        ))}
      </ol>
    </div>
  );
}

const lowestIn = (pairs: Pair[], mode: Mode) => Math.min(...pairs.filter((pair) => pair.mode === mode).map((pair) => pair.ratio));

/** The result stands beside the group, so it shows on a phone too, where the table scrolls sideways. */
function Checked({ result }: { result: Result }) {
  const groups = [...new Set(result.pairs.map((pair) => pair.group))];
  return (
    <StaticTable caption="Checked pairs by group" captionHidden>
      <thead>
        <tr>
          <th>Group</th>
          <th>Result</th>
          <th>Pairs</th>
          <th>Needs</th>
          <th>Lowest in Light</th>
          <th>Lowest in Dark</th>
        </tr>
      </thead>
      <tbody>
        {groups.map((group) => {
          const pairs = result.pairs.filter((pair) => pair.group === group);
          const low = Math.min(...pairs.map((pair) => pair.ratio));
          return (
            <tr key={group}>
              <th scope="row" className={styles.group}>{group}</th>
              <td>
                <Verdict pass={low >= pairs[0].min} large={low >= LARGE} />
              </td>
              <td>{pairs.length}</td>
              <td>{`${pairs[0].min} : 1`}</td>
              <td>{ratio(lowestIn(pairs, 'light'))}</td>
              <td>{ratio(lowestIn(pairs, 'dark'))}</td>
            </tr>
          );
        })}
      </tbody>
    </StaticTable>
  );
}

/** Focus moves to the first field of a part when the button that was pressed is gone. */
const focusIn = (part: string) => requestAnimationFrame(() => document.querySelector<HTMLElement>(`#${part} input`)?.focus());

const FIRST = 5;
function Failures({ failed }: { failed: Pair[] }) {
  const [all, setAll] = useState(false);
  // The button leaves with the press, so focus moves on to the first place it brought.
  const next = useRef<HTMLLIElement>(null);
  return (
    <div className="medo-stack medo-gap-content">
      <ul className={styles.failures}>
        {(all ? failed : failed.slice(0, FIRST)).map((pair, i) => (
          <li ref={i === FIRST ? next : undefined} tabIndex={i === FIRST ? -1 : undefined} key={`${pair.mode}-${pair.text}-${pair.surface}`}>
            <span className={styles.failure} style={{ color: pair.colors[0], background: pair.colors[1] }} aria-hidden="true">
              {pair.min === LARGE ? <Square fill="currentColor" /> : 'Aa'}
            </span>
            <span className={styles.place}>
              <span className="medo-text-label-md">{`${where(pair)}, in ${MODES[pair.mode]}`}</span>
              <span className="medo-text-caption medo-text-secondary">{`${pair.colors[0].slice(0, 7).toUpperCase()} on ${pair.colors[1].slice(0, 7).toUpperCase()}`}</span>
            </span>
            <span className={styles.value}>
              <span className="medo-text-label-md-strong">{ratio(pair.ratio)}</span>
              <span className="medo-text-caption medo-text-secondary">{`needs ${pair.min} : 1`}</span>
            </span>
          </li>
        ))}
      </ul>
      {failed.length > FIRST && !all && (
        <Button variant="text" size="sm" onPress={() => {
            setAll(true);
            requestAnimationFrame(() => next.current?.focus());
          }}>
          {`Show all ${failed.length}`}
        </Button>
      )}
    </div>
  );
}

/**
 * The cards below the recommendations: what comes out of a choice. Kept as they are while the choice is the same, and
 * given a choice that may be a moment old, so typing and dragging never wait for them.
 */
const Outcome = memo(function Outcome({ from, rules, onTry }: { from: { choice: Choice; brand: string; ownBase: string }; rules: Rules; onTry?: (tokens?: Tokens) => void }) {
  const { choice, brand, ownBase } = from;
  const [seen, setSeen] = useState<Seen>('all');
  const result = useMemo(() => check(choice, rules), [choice, rules]);
  const good = useMemo(() => hints(choice, rules), [choice, rules]);
  const primary = useMemo(() => brandSteps(choice.brand, rules), [choice.brand, rules]);
  const neutral = useMemo(() => graySteps(choice, rules), [choice, rules]);
  const count = result.failed.length;
  return (
    <>
      <Card
        title={
          <Explained about="About the steps" text="One color is not enough for a product. It needs light shades for backgrounds and dark ones for text, for hover and for Dark. We build these eleven steps from your color, from 50, the lightest, to 950, the darkest.">
            The steps med.o builds
          </Explained>
        }
        headingLevel={2}
      >
        <div className="medo-stack medo-gap-fields">
          <Steps title="Brand color" text={choice.brand === brand ? 'Your color stands at step 600 as it is. The other steps follow its hue.' : 'The closest color that works stands at step 600.'} colors={primary} own={600} />
          <Steps title="Base color" text={isHex(choice.gray) ? `${choice.gray === ownBase ? 'Your gray' : 'The closest gray that works'} stands at step ${choice.grayStep ?? 600}.` : 'The gray for text, lines and backgrounds.'} colors={neutral} own={isHex(choice.gray) ? (choice.grayStep ?? 600) : undefined} />
        </div>
      </Card>
      <Card
        title={
          <Explained about="About the preview" text="A small piece of a product, made of our components in your theme. It follows every change you make, in Light and Dark at once.">
            How it looks
          </Explained>
        }
        headingLevel={2}
      >
        <div className="medo-stack medo-gap-content">
          <div className={`medo-stack medo-gap-inline ${styles.seen}`}>
            <div className={`medo-text-label-md ${styles.label}`}>
              <Explained
                about="About color blindness"
                text="About 1 in 12 men and 1 in 200 women cannot tell some reds and greens apart, mostly from birth. Choose a group to see your theme the way they do."
              >
                Seen by
              </Explained>
            </div>
            <Select aria-label="Seen by" value={seen} onChange={(value) => value != null && setSeen(value as Seen)}>
              {VISIONS.map((each) => (
                <Option key={each.id} id={each.id} description={each.description}>
                  {each.name}
                </Option>
              ))}
            </Select>
          </div>
          <VisionFilters />
          <div className={styles.looks}>
            {(['light', 'dark'] as const).map((mode) => (
              <figure key={mode}>
                <figcaption className="medo-text-label-md">{MODES[mode]}</figcaption>
                <Sample mode={mode} vars={varsOf(choice, rules, mode)} seen={seen} />
              </figure>
            ))}
          </div>
        </div>
      </Card>
      <Card
        title={
          <Explained about="About the checks" text="Contrast is how far two colors lie apart in brightness, from 1 : 1 for the same color to 21 : 1 for black on white. Each row is one use of color in our components and shows its weakest pair.">
            What was checked
          </Explained>
        }
        subtitle="Text needs 4.5 : 1, controls and charts need 3 : 1 (WCAG 2.2 AA)."
        headingLevel={2}
      >
        <Checked result={result} />
      </Card>
      {count > 0 && (
        <Card title="What does not pass" subtitle={`${count} ${count === 1 ? 'place that is' : 'places that are'} hard to see${count === 1 ? '' : ', the worst first'}.`} headingLevel={2}>
          <Failures failed={result.failed} />
        </Card>
      )}
      {good.length > 0 && (
        <Card title="Good to know" subtitle="No rule asks for this, but it helps people." headingLevel={2}>
          <ul className={styles.hints}>
            {good.map((hint) => (
              <li key={hint.id}>
                <Lightbulb aria-hidden="true" />
                <div className="medo-stack medo-gap-inline">
                  <h3 className="medo-text-label-md-strong">{hint.title}</h3>
                  <p className="medo-text-body-sm medo-text-secondary">{hint.text}</p>
                  {hint.tokens && onTry && (
                    <Button variant="secondary" size="sm" className={styles.take} onPress={() => onTry(hint.tokens)}>
                      {hint.action}
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
});

interface Done {
  theme: SavedTheme;
  kept: boolean;
}

function SaveForm({ name, onName, button, isDisabled, done, onSave }: { name: string; onName: (name: string) => void; button: string; isDisabled: boolean; done: Done | null; onSave: () => void }) {
  return (
    <form
      className="medo-stack medo-gap-content"
      onSubmit={(event) => {
        event.preventDefault();
        onSave();
      }}
    >
      <TextField label="Name" placeholder="Brand blue" description="You find your theme under this name in Create." value={name} onChange={onName} />
      <div>
        <Button type="submit" startIcon={<Save />} isDisabled={isDisabled}>
          {button}
        </Button>
        <p role="status" className={`medo-text-body-sm medo-text-secondary ${styles.done}`}>
          {done && (
            <>
              {done.kept ? `${done.theme.name} is saved. ` : `Your browser does not store anything, so ${done.theme.name} is gone when you close this page. `}
              <Link href="/create" onPress={() => choose(done.theme)}>
                See it in Create
              </Link>
            </>
          )}
        </p>
      </div>
      {isDisabled && <p className="medo-text-body-sm medo-text-secondary">A theme can be saved as soon as all checks pass.</p>}
    </form>
  );
}

export function ThemeMaker({ rules }: { rules: Rules }) {
  const saved = useSaved();
  const [brand, setBrand] = useKept('brand', '#395ED8');
  const [base, setBase] = useKept('base', 'slate');
  const [ownBase, setOwnBase] = useKept('own-base', '#5E6472');
  // The ways that were chosen, and a small change a hint offered. A new color starts again without them.
  const [themeWay, setThemeWay] = useKept<string | null>('theme-way', null);
  const [baseWay, setBaseWay] = useKept<string | null>('base-way', null);
  const [extra, setExtra] = useKept<Tokens | undefined>('extra', undefined);
  const [stored, setStored] = useKept<Choice | undefined>('stored', undefined);
  const [name, setName] = useState('');
  const [done, setDone] = useState<Done | null>(null);
  const fresh = (change: () => void) => {
    change();
    setThemeWay(null);
    setBaseWay(null);
    setExtra(undefined);
    setStored(undefined);
    setDone(null);
  };
  // Another way: a small change that was made to the one before does not fit it.
  const takeTheme = useCallback((id: string | null) => {
    setThemeWay(id);
    setExtra(undefined);
    setDone(null);
  }, [setThemeWay, setExtra]);
  const takeBase = useCallback((id: string | null) => {
    setBaseWay(id);
    setExtra(undefined);
    setDone(null);
  }, [setBaseWay, setExtra]);
  const tryOut = useCallback((tokens?: Tokens) => {
    setExtra(tokens);
    setDone(null);
  }, [setExtra]);

  const plain: Choice = useMemo(() => ({ brand, gray: base === OWN ? ownBase : base }), [brand, base, ownBase]);
  const advice = useMemo(() => advise(plain, rules), [plain, rules]);
  const baseWays = advice.base;
  const withBase: Choice = useMemo(() => {
    const way = baseWays.find((each) => each.id === baseWay)?.choice;
    return way ? { brand, gray: way.gray, grayStep: way.grayStep } : plain;
  }, [baseWays, baseWay, brand, plain]);
  const themeWays = useMemo(() => (withBase === plain ? advice : advise(withBase, rules)).theme, [advice, plain, rules, withBase]);
  const choice: Choice = useMemo(() => {
    if (stored) return stored;
    const way = themeWays.find((each) => each.id === themeWay)?.choice;
    const tokens = { ...way?.tokens, ...extra };
    return { ...withBase, brand: way?.brand ?? brand, ...(Object.keys(tokens).length > 0 && { tokens }) };
  }, [brand, extra, stored, themeWay, themeWays, withBase]);

  const result = useMemo(() => check(choice, rules), [choice, rules]);
  const passes = result.level === 'success';
  const grayDot = (id: string) => graySteps({ brand, gray: id }, rules)[5];
  const count = result.failed.length;
  const ways = stored ? 0 : themeWays.length + baseWays.length;
  // Why a color needs help, in one sentence: its worst pair, measured before anything was chosen.
  const reason = (of: Choice, title: string) => {
    const { lowest } = check(of, rules);
    return `${title} ${where(lowest)} has a contrast of ${ratio(lowest.ratio)} in ${MODES[lowest.mode]} and needs ${lowest.min} : 1.`;
  };
  const back = (onPress: () => void) => (
    <Button variant="ghost" size="sm" startIcon={<Undo2 />} className={styles.take} onPress={onPress}>
      Undo
    </Button>
  );
  const chosen = themeWay !== null || baseWay !== null;
  const title = name.trim() || choice.brand.toUpperCase();
  const replaces = !done && saved.some((each) => each.name === title);
  const verdict = passes ? 'Your colors pass' : result.level === 'warning' ? 'Almost there' : 'Your colors do not pass yet';
  const summary = passes ? `All ${result.pairs.length} checks pass, in Light and Dark.` : `${count} of ${result.pairs.length} checks ${count === 1 ? 'fails' : 'fail'}.`;
  const form = (
    <SaveForm
      name={name}
      onName={(next) => {
        setName(next);
        setDone(null);
      }}
      button={replaces ? `Replace ${title}` : 'Save for Create'}
      isDisabled={!passes}
      done={done}
      onSave={() => {
        const theme = { name: title, ...choice };
        setDone({ theme, kept: save(theme) });
        setName(title);
      }}
    />
  );
  // What the cards at the right are drawn from: a moment behind while somebody types or drags.
  const from = useDeferredValue(useMemo(() => ({ choice, brand, ownBase }), [choice, brand, ownBase]));
  const shownBase = useDeferredValue(baseWays);
  const shownTheme = useDeferredValue(themeWays);

  return (
    <div className={styles.maker}>
      <Card title="Your colors" headingLevel={2} className={styles.settings}>
        <div id="your-colors" className="medo-stack medo-gap-fields">
          {saved.length > 0 && (
            <SavedThemes
              themes={saved}
              onRemove={(each) => {
                remove(each);
                if (saved.length === 1) focusIn('your-colors');
              }}
              onOpen={(theme) => {
                fresh(() => {
                  setBrand(theme.brand);
                  setBase(isHex(theme.gray) ? OWN : theme.gray);
                  if (isHex(theme.gray)) setOwnBase(theme.gray);
                });
                setName(theme.name);
                // One that was saved before a check was added starts again from its color, with our recommendations.
                const made = { brand: theme.brand, gray: theme.gray, tokens: theme.tokens, grayStep: theme.grayStep };
                if (check(made, rules).failed.length === 0) setStored(made);
              }}
            />
          )}
          <ColorInput label="Brand color" description="The color of buttons, links and what is selected." value={brand} onChange={(hex) => fresh(() => setBrand(hex))} />
          <div className="medo-stack medo-gap-inline">
            <div className={`medo-text-label-md ${styles.label}`}>
              <Explained about="About the base color" text="The gray your product is made of: text, lines, borders and backgrounds. Slate is the gray of med.o. Warm and Tinted carry a touch of color, and you can bring a gray of your own.">
                Base color
              </Explained>
            </div>
            <Select aria-label="Base color" description="The gray of text, lines and areas." value={base} onChange={(value) => value != null && fresh(() => setBase(String(value)))} leadingIcon={<Dot color={base === OWN ? ownBase : grayDot(base)} />}>
            {[...GRAYS, { id: OWN, name: 'Your own' }].map((each) => (
              <Option key={each.id} id={each.id} icon={<Dot color={each.id === OWN ? ownBase : grayDot(each.id)} />}>
                {each.name}
              </Option>
            ))}
            </Select>
          </div>
          {base === OWN && <ColorInput label="Your base color" description="A gray with a touch of color works best." value={ownBase} onChange={(hex) => fresh(() => setOwnBase(hex))} />}
          <Alert tone={result.level} title={verdict}>
            {passes
              ? summary
              : `${summary} ${ways > 0 && !chosen ? `We have ${ways === 1 ? 'a recommendation' : `${ways} recommendations`} that ${ways === 1 ? 'makes' : 'make'} your ${baseWays.length > 0 && themeWays.length > 0 ? 'colors' : 'color'} work.` : ''}`}
          </Alert>
          <Spoken>{`${verdict}. ${summary}`}</Spoken>
          <div className={styles.saveHere}>{form}</div>
        </div>
      </Card>

      <div className={styles.results}>
        {!stored && shownBase.length > 0 && (
          <Card
            title={`Our ${shownBase.length === 1 ? 'recommendation' : 'recommendations'} for your base color`}
            subtitle={`${reason({ brand: rules.primary[6], gray: plain.gray }, baseWay === null ? 'Your gray does not work everywhere yet.' : 'As it was, your gray did not work everywhere.')} Choose one to try it, and everything below changes with it.`}
            headingLevel={2}
          >
            <div id="base-ways" className="medo-stack medo-gap-content">
              <Ways kind="base" label="Recommendations for your base color" ways={shownBase} rules={rules} value={baseWay} onChange={takeBase} />
              {baseWay !== null && back(() => {
                takeBase(null);
                focusIn('base-ways');
              })}
            </div>
          </Card>
        )}
        {!stored && shownTheme.length > 0 && (
          <Card
            title={`Our ${shownTheme.length === 1 ? 'recommendation' : 'recommendations'} for your brand color`}
            subtitle={`${reason(withBase, themeWay === null ? 'Your color does not work everywhere yet.' : 'As it was, your color did not work everywhere.')} Choose one to try it, and everything below changes with it.`}
            headingLevel={2}
          >
            <div id="theme-ways" className="medo-stack medo-gap-content">
              <Ways kind="theme" label="Recommendations for your brand color" ways={shownTheme} rules={rules} value={themeWay} onChange={takeTheme} />
              {themeWay !== null && back(() => {
                takeTheme(null);
                focusIn('theme-ways');
              })}
            </div>
          </Card>
        )}
        <div className={styles.saveAfter}>
          <Card title="Save your theme" headingLevel={2}>
            {form}
          </Card>
        </div>
        <Outcome from={from} rules={rules} onTry={stored ? undefined : tryOut} />
      </div>
    </div>
  );
}
