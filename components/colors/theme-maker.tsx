/**
 * Create a theme: the settings in a card at the left, what comes out of them in cards at the right. When a color does
 * not pass, our recommendations come first, and the one that is chosen shows in all cards below: the steps, the
 * components in Light and Dark, what was checked, what still fails, and what is good to know although no rule asks.
 */
'use client';

import { useMemo, useState } from 'react';
import { Check, Lightbulb, Save, Square, Undo2, X } from 'lucide-react';
import { Alert, Badge, Button, Card, ColorField, ColorSwatch, Link, Option, Select, Tag, TagGroup, TextField } from '@med-o/ui';
import { StaticTable } from '@med-o/ui/static-table';
import { GRAYS, STEPS } from '../create/theme';
import { advise, hints } from './advice';
import { LARGE, brandSteps, check, graySteps, isHex, type Choice, type Mode, type Pair, type Result, type Rules, type Tokens } from './check';
import { Explained } from './explained';
import { Sample, VISIONS, VisionFilters, type Seen } from './sample';
import { remove, save, useSaved } from './saved';
import { Ways, varsOf } from './ways';
import styles from './colors.module.css';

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
const where = (pair: Pair) => `${TEXT[pair.text] ?? (pair.text.startsWith('code/') ? 'Code' : pair.text)} ${SURFACE[pair.surface] ?? `on ${pair.surface}`}`;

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

function Checked({ result }: { result: Result }) {
  const groups = [...new Set(result.pairs.map((pair) => pair.group))];
  return (
    <StaticTable caption="Checked pairs by group" captionHidden>
      <thead>
        <tr>
          <th>Group</th>
          <th>Pairs</th>
          <th>Needs</th>
          <th>Lowest in Light</th>
          <th>Lowest in Dark</th>
          <th>Result</th>
        </tr>
      </thead>
      <tbody>
        {groups.map((group) => {
          const pairs = result.pairs.filter((pair) => pair.group === group);
          const low = Math.min(...pairs.map((pair) => pair.ratio));
          return (
            <tr key={group}>
              <th scope="row" className={styles.group}>{group}</th>
              <td>{pairs.length}</td>
              <td>{`${pairs[0].min} : 1`}</td>
              <td>{ratio(lowestIn(pairs, 'light'))}</td>
              <td>{ratio(lowestIn(pairs, 'dark'))}</td>
              <td>
                <Verdict pass={low >= pairs[0].min} large={low >= LARGE} />
              </td>
            </tr>
          );
        })}
      </tbody>
    </StaticTable>
  );
}

const FIRST = 5;
function Failures({ failed }: { failed: Pair[] }) {
  const [all, setAll] = useState(false);
  return (
    <div className="medo-stack medo-gap-content">
      <ul className={styles.failures}>
        {(all ? failed : failed.slice(0, FIRST)).map((pair) => (
          <li key={`${pair.mode}-${pair.text}-${pair.surface}`}>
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
        <Button variant="text" size="sm" onPress={() => setAll(true)}>
          {`Show all ${failed.length}`}
        </Button>
      )}
    </div>
  );
}

export function ThemeMaker({ rules }: { rules: Rules }) {
  const saved = useSaved();
  const [brand, setBrand] = useState('#395ED8');
  const [base, setBase] = useState('slate');
  const [ownBase, setOwnBase] = useState('#5E6472');
  // The ways that were chosen, and a small change a hint offered. A new color starts again without them.
  const [themeWay, setThemeWay] = useState<string | null>(null);
  const [baseWay, setBaseWay] = useState<string | null>(null);
  const [extra, setExtra] = useState<Tokens>();
  const [stored, setStored] = useState<Choice>();
  const [seen, setSeen] = useState<Seen>('all');
  const [name, setName] = useState('');
  const [done, setDone] = useState('');
  const fresh = (change: () => void) => {
    change();
    setThemeWay(null);
    setBaseWay(null);
    setExtra(undefined);
    setStored(undefined);
    setDone('');
  };

  const plain: Choice = useMemo(() => ({ brand, gray: base === OWN ? ownBase : base }), [brand, base, ownBase]);
  const baseWays = useMemo(() => advise(plain, rules).base, [plain, rules]);
  const withBase: Choice = useMemo(() => {
    const way = baseWays.find((each) => each.id === baseWay)?.choice;
    return way ? { brand, gray: way.gray, grayStep: way.grayStep } : plain;
  }, [baseWays, baseWay, brand, plain]);
  const themeWays = useMemo(() => advise(withBase, rules).theme, [withBase, rules]);
  const choice: Choice = useMemo(() => {
    if (stored) return stored;
    const way = themeWays.find((each) => each.id === themeWay)?.choice;
    const tokens = { ...way?.tokens, ...extra };
    return { ...withBase, brand: way?.brand ?? brand, ...(Object.keys(tokens).length > 0 && { tokens }) };
  }, [brand, extra, stored, themeWay, themeWays, withBase]);

  const result = useMemo(() => check(choice, rules), [choice, rules]);
  const good = useMemo(() => hints(choice, rules), [choice, rules]);
  const passes = result.level === 'success';
  const primary = useMemo(() => brandSteps(choice.brand, rules), [choice.brand, rules]);
  const neutral = useMemo(() => graySteps(choice, rules), [choice, rules]);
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
      Back to your color as it was
    </Button>
  );
  const chosen = themeWay !== null || baseWay !== null;

  return (
    <div className={styles.maker}>
      <Card title="Your colors" headingLevel={2} className={styles.settings}>
        <div className="medo-stack medo-gap-fields">
          <ColorField label="Theme color" description="The color of buttons, links and what is selected." value={brand} onChange={(hex) => isHex(hex) && hex !== brand && fresh(() => setBrand(hex))} />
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
          {base === OWN && <ColorField label="Your base color" description="A gray with a touch of color works best." value={ownBase} onChange={(hex) => isHex(hex) && hex !== ownBase && fresh(() => setOwnBase(hex))} />}
          <Alert tone={result.level} title={passes ? 'Your theme is accessible' : result.level === 'warning' ? 'Almost accessible' : 'Not accessible yet'}>
            {passes
              ? `All ${result.pairs.length} checks pass, in Light and Dark.`
              : `${count} of ${result.pairs.length} checks ${count === 1 ? 'fails' : 'fail'}. ${ways > 0 && !chosen ? `We have ${ways === 1 ? 'a recommendation' : `${ways} recommendations`} that ${ways === 1 ? 'makes' : 'make'} your ${baseWays.length > 0 && themeWays.length > 0 ? 'colors' : 'color'} work.` : ''}`}
          </Alert>
          <form
            className={`medo-stack medo-gap-content ${styles.save}`}
            onSubmit={(event) => {
              event.preventDefault();
              const title = name.trim() || brand.toUpperCase();
              save({ name: title, ...choice });
              setName('');
              setDone(title);
            }}
          >
            <TextField label="Name" placeholder="Brand blue" description="Your theme stands under this name in Create." value={name} onChange={setName} />
            <div>
              <Button type="submit" startIcon={<Save />} isDisabled={!passes}>
                Save for Create
              </Button>
              <p role="status" className={`medo-text-body-sm medo-text-secondary ${styles.done}`}>
                {done && (
                  <>
                    {`${done} is saved. `}
                    <Link href="/create">See it in Create</Link>
                  </>
                )}
              </p>
            </div>
            {!passes && <p className="medo-text-body-sm medo-text-secondary">A theme can be saved as soon as all checks pass.</p>}
          </form>
          {saved.length > 0 && (
            <TagGroup
              label="Saved themes"
              onRemove={(keys) => [...keys].forEach((key) => remove(String(key)))}
              onAction={(key) => {
                const theme = saved.find((each) => each.name === key);
                if (!theme) return;
                fresh(() => {
                  setBrand(theme.brand);
                  setBase(isHex(theme.gray) ? OWN : theme.gray);
                  if (isHex(theme.gray)) setOwnBase(theme.gray);
                });
                setStored({ brand: theme.brand, gray: theme.gray, tokens: theme.tokens, grayStep: theme.grayStep });
              }}
            >
              {saved.map((theme) => (
                <Tag key={theme.name} id={theme.name} icon={<Dot color={theme.brand} />} textValue={theme.name}>
                  {theme.name}
                </Tag>
              ))}
            </TagGroup>
          )}
        </div>
      </Card>

      <div className={styles.results}>
        {!stored && baseWays.length > 0 && (
          <Card
            title={`Our ${baseWays.length === 1 ? 'recommendation' : 'recommendations'} for your base color`}
            subtitle={`${reason({ brand: rules.primary[6], gray: plain.gray }, 'Your gray does not work everywhere yet.')} Choose one to try it, and everything below changes with it.`}
            headingLevel={2}
          >
            <div className="medo-stack medo-gap-content">
              <Ways kind="base" label="Recommendations for your base color" ways={baseWays} rules={rules} value={baseWay} onChange={setBaseWay} />
              {baseWay !== null && back(() => setBaseWay(null))}
            </div>
          </Card>
        )}
        {!stored && themeWays.length > 0 && (
          <Card
            title={`Our ${themeWays.length === 1 ? 'recommendation' : 'recommendations'} for your theme color`}
            subtitle={`${reason(withBase, 'Your color does not work everywhere yet.')} Choose one to try it, and everything below changes with it.`}
            headingLevel={2}
          >
            <div className="medo-stack medo-gap-content">
              <Ways kind="theme" label="Recommendations for your theme color" ways={themeWays} rules={rules} value={themeWay} onChange={setThemeWay} />
              {themeWay !== null && back(() => setThemeWay(null))}
            </div>
          </Card>
        )}
        <Card
          title={
            <Explained about="About the steps" text="One color is not enough for a product. It needs light shades for backgrounds and dark ones for text, for hover and for Dark. We build these eleven steps from your color, from 50, the lightest, to 950, the darkest.">
              The steps med.o builds
            </Explained>
          }
          headingLevel={2}
        >
          <div className="medo-stack medo-gap-fields">
            <Steps title="Theme" text={choice.brand === brand ? 'Your color stands at step 600 as it is. The other steps follow its hue.' : 'The closest color that works stands at step 600.'} colors={primary} own={600} />
            <Steps title="Base color" text={isHex(choice.gray) ? `${choice.gray === ownBase ? 'Your gray' : 'The closest gray that works'} stands at step ${choice.grayStep ?? 600}.` : 'The gray beside it.'} colors={neutral} own={isHex(choice.gray) ? (choice.grayStep ?? 600) : undefined} />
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
          subtitle="Text needs 4.5 : 1, controls need 3 : 1 (WCAG 2.2 AA)."
          headingLevel={2}
        >
          <Checked result={result} />
        </Card>
        {count > 0 && (
          <Card title="What does not pass" subtitle={`${count} ${count === 1 ? 'place' : 'places'} where people would have trouble to see something, the hardest first.`} headingLevel={2}>
            <Failures failed={result.failed} />
          </Card>
        )}
        {good.length > 0 && (
          <Card title="Good to know" subtitle="No rule asks for this, and people still trip over it." headingLevel={2}>
            <ul className={styles.hints}>
              {good.map((hint) => (
                <li key={hint.id}>
                  <Lightbulb aria-hidden="true" />
                  <div className="medo-stack medo-gap-inline">
                    <h3 className="medo-text-label-md-strong">{hint.title}</h3>
                    <p className="medo-text-body-sm medo-text-secondary">{hint.text}</p>
                    {hint.choice && !stored && (
                      <Button variant="secondary" size="sm" className={styles.take} onPress={() => setExtra(hint.choice?.tokens)}>
                        {hint.action}
                      </Button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    </div>
  );
}
