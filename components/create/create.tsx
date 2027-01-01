/**
 * Create: people set a look and see the components in it. The choices stand at the left, the preview beside them in a
 * frame of its own, so widths, overlays and fonts are real: the patterns first, or the variants of one component
 * (preview.tsx). The frame carries the custom properties of the theme (data-look), and the page in it takes them. On
 * a phone the choices open in a sheet, and the preview is as high as its content, so the page scrolls, not the frame.
 * The theme stays in the browser until people reset it (localStorage); the code to copy is the same custom properties.
 */
'use client';

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { Braces, CircleCheck, Eye, Monitor, RotateCcw, Shuffle, SlidersHorizontal, Smartphone, Tablet } from 'lucide-react';
import { BottomSheet, Button, CodeBlock, ColorSwatch, Combobox, Dialog, DialogTrigger, Link, ListBoxSection, Option, Select } from '@med-o/ui';
import { Popover, PopoverTrigger } from '@med-o/ui/popover';
import { useSaved } from '../colors/saved';
import styles from './create.module.css';
import { HEIGHT, LOOK } from './preview';
import { BRANDS, DEFAULT, FONTS, GRAYS, RADII, STEPS, cssTokens, fontsToLoad, known, shuffle, stepsOf, textOf, vars, type Colors, type Theme } from './theme';

/** A component page that has a preview, as the choice lists it. */
export interface PreviewPage {
  id: string;
  title: string;
  group: string;
}

/** What the preview shows first: the cards of Home, each a small piece of a product. */
const PATTERNS = 'patterns';

/** Screens in the size of a current phone and tablet, upright, in CSS px. Desktop takes all the room. */
const DEVICES = {
  desktop: { name: 'Desktop', icon: <Monitor />, size: undefined },
  tablet: { name: 'Tablet', icon: <Tablet />, size: [820, 1180] },
  phone: { name: 'Phone', icon: <Smartphone />, size: [393, 852] },
} as const;
type Device = keyof typeof DEVICES;

/* ---------- The theme, kept in the browser ---------- */

const KEY = 'create-theme';
let current: Theme | undefined;
const listeners = new Set<() => void>();

function read(): Theme {
  if (current) return current;
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    current = known(typeof stored === 'object' && stored ? stored : {});
  } catch {
    current = DEFAULT;
  }
  return current;
}

function write(theme: Theme) {
  current = theme;
  try {
    localStorage.setItem(KEY, JSON.stringify(theme));
  } catch {
    // Storage blocked: the theme lives as long as the page.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  // Another tab changed the theme.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    current = undefined;
    onChange();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener('storage', onStorage);
  };
}

/** The static build renders the default look; the stored theme follows before the first paint. */
const useStoredTheme = () => useSyncExternalStore(subscribe, read, () => DEFAULT);
/** An own theme is the one saved on /colors: changed there, it changes here, and deleted there, the theme chosen before it is back. */
function useTheme(): Theme {
  const theme = useStoredTheme();
  const saved = useSaved();
  return theme.own ? { ...theme, own: saved.find((each) => each.name === theme.own?.name) } : theme;
}

/* ---------- Small pictures of a choice ---------- */

const Dot = ({ color }: { color: string }) => <ColorSwatch color={color} size="xs" shape="circle" aria-hidden="true" />;

/** One corner with the radius of the choice. */
const Corner = ({ radius }: { radius: number }) => {
  const r = radius / 2;
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <path d={r ? `M3 13V${3 + r}a${r} ${r} 0 0 1 ${r}-${r}H13` : 'M3 13V3H13'} />
    </svg>
  );
};
/** The step of a radius the corner is drawn with: md. */
const cornerOf = (id: string) => (RADII.find((radius) => radius.id === id) ?? RADII[0]).values[1];

/* ---------- The choices ---------- */

/** The id of a theme from /colors in the list: this before its name. */
const MINE = 'mine:';

interface PreviewOptionsProps {
  pages: PreviewPage[];
  view: string;
  onView: (view: string) => void;
  /** Without it there is one device, the one in the hand. */
  device?: Device;
  onDevice?: (device: Device) => void;
}

function Controls({ theme, colors }: { theme: Theme; colors: Colors }) {
  const set = (key: keyof Theme) => (value: unknown) => value != null && write({ ...theme, [key]: String(value) });
  const brand = colors.brands[theme.brand];
  const { ramp, gray: grayRamp } = stepsOf(theme, colors);
  const { own } = theme;
  const saved = useSaved();
  const setTheme = (value: unknown) => {
    const id = String(value ?? '');
    const made = id.startsWith(MINE) ? saved.find((each) => MINE + each.name === id) : undefined;
    if (made) write({ ...theme, own: made });
    else if (id) write({ ...theme, own: undefined, brand: id });
  };
  const brands = BRANDS.map((each) => (
    <Option key={each.id} id={each.id} icon={<Dot color={colors.brands[each.id].ramp[6]} />}>
      {each.name}
    </Option>
  ));
  const fonts = FONTS.map((font) => (
    <Option key={font.id} id={font.id}>
      {font.name}
    </Option>
  ));
  return (
    <div className={styles.controls}>
      <Select
        label="Base color"
        value={own ? MINE : theme.gray}
        onChange={set('gray')}
        isDisabled={!!own}
        description={own && 'Comes with your theme.'}
        leadingIcon={<Dot color={grayRamp[5]} />}
      >
        {own && (
          <Option id={MINE} icon={<Dot color={grayRamp[5]} />}>
            {GRAYS.find((gray) => gray.id === own.gray)?.name ?? 'Your own'}
          </Option>
        )}
        {GRAYS.map((gray) => (
          <Option key={gray.id} id={gray.id} icon={<Dot color={brand.grays[gray.id][5]} />}>
            {gray.name}
          </Option>
        ))}
      </Select>
      <div className={styles.control}>
        <Select label="Theme" value={own ? MINE + own.name : theme.brand} onChange={setTheme} leadingIcon={<Dot color={ramp[6]} />}>
          {saved.length > 0 ? (
            <>
              <ListBoxSection title="Your themes">
                {saved.map((each) => (
                  <Option key={each.name} id={MINE + each.name} icon={<Dot color={each.brand} />}>
                    {each.name}
                  </Option>
                ))}
              </ListBoxSection>
              <ListBoxSection title="Themes of med.o">{brands}</ListBoxSection>
            </>
          ) : (
            brands
          )}
        </Select>
        <div className={styles.ramp} aria-hidden="true">
          {ramp.map((color, i) => (
            <i key={STEPS[i]} style={{ background: color }} />
          ))}
        </div>
        <p className={`${styles.hint} medo-text-caption medo-text-secondary`}>
          <CircleCheck aria-hidden="true" />
          Meets WCAG 2.2 AA
          <Link href="/colors" variant="standalone" size="sm">
            Use your own color
          </Link>
        </p>
      </div>
      <Select label="Heading font" value={theme.heading} onChange={set('heading')}>
        {fonts}
      </Select>
      <Select label="Body font" value={theme.font} onChange={set('font')}>
        {fonts}
      </Select>
      <Select label="Radius" value={theme.radius} onChange={set('radius')} leadingIcon={<Corner radius={cornerOf(theme.radius)} />}>
        {RADII.map((radius) => (
          <Option key={radius.id} id={radius.id} icon={<Corner radius={radius.values[1]} />}>
            {radius.name}
          </Option>
        ))}
      </Select>
    </div>
  );
}

/** What the preview shows, not how it looks: a component instead of the patterns, and the size of the screen. */
function PreviewOptions({ pages, view, onView, device, onDevice }: PreviewOptionsProps) {
  const groups = [...new Set(pages.map((page) => page.group))];
  return (
    <div className={styles.controls}>
      {device && onDevice && (
        <Select label="Device" value={device} onChange={(value) => value != null && onDevice(String(value) as Device)} leadingIcon={DEVICES[device].icon}>
          {Object.entries(DEVICES).map(([id, { name, icon, size }]) => (
            <Option key={id} id={id} icon={icon} description={size ? `${size[0]} × ${size[1]} px` : 'As wide as there is room'}>
              {name}
            </Option>
          ))}
        </Select>
      )}
      <Combobox label="Show" description="Type the name of a component." value={view} onChange={(value) => value != null && onView(String(value))}>
        <Option id={PATTERNS}>Patterns</Option>
        {groups.map((group) => (
          <ListBoxSection key={group} title={group}>
            {pages
              .filter((page) => page.group === group)
              .map((page) => (
                <Option key={page.id} id={page.id}>
                  {page.title}
                </Option>
              ))}
          </ListBoxSection>
        ))}
      </Combobox>
    </div>
  );
}

const More = ({ theme }: { theme: Theme }) => (
  <div className={styles.more}>
    <Button variant="secondary" startIcon={<Shuffle />} onPress={() => write(shuffle(theme))}>
      Shuffle
    </Button>
    <Button variant="ghost" startIcon={<RotateCcw />} onPress={() => write(DEFAULT)}>
      Reset
    </Button>
  </div>
);

function Code({ theme, colors }: { theme: Theme; colors: Colors }) {
  const tokens = cssTokens(theme, colors);
  const toLoad = fontsToLoad(theme);
  return (
    <DialogTrigger>
      <Button startIcon={<Braces />}>Get the code</Button>
      <Dialog title="Your theme" description="Put these lines after the import of the tokens. Light and Dark both follow them." size="lg" cancelLabel="Close">
        <div className={styles.code}>
          <CodeBlock title="theme.css" code={textOf(tokens)} tokens={tokens} language="css" copyable />
          {toLoad.length > 0 && <p className="medo-text-body-sm medo-text-secondary">Load {toLoad.join(' and ')} in your app as well. The theme only names the fonts.</p>}
        </div>
      </Dialog>
    </DialogTrigger>
  );
}

/* ---------- The preview ---------- */

/** The preview in the size of the device, made smaller until it fits. Desktop takes all the room. */
function Stage({ device, children }: { device: Device; children: ReactNode }) {
  const room = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const size = DEVICES[device].size;
  useEffect(() => {
    const [around, inside] = [room.current, body.current];
    if (!size || !around || !inside) return;
    // The size of the device with its edge, before it is made smaller, against the room it has.
    const fit = () => setScale(Math.min(1, around.clientWidth / inside.offsetWidth, around.clientHeight / inside.offsetHeight));
    const observer = new ResizeObserver(fit);
    observer.observe(around);
    fit();
    return () => observer.disconnect();
  }, [size]);
  return (
    <section className={styles.stage} aria-label="Preview" data-device={device}>
      <div className={styles.room} ref={room}>
        <div className={styles.device} ref={body} style={size && ({ '--device-width': `${size[0]}px`, '--device-height': `${size[1]}px`, '--device-scale': scale } as CSSProperties)}>
          {children}
        </div>
      </div>
    </section>
  );
}

function Frame({ view, look }: { view: string; look: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState<number>();
  useEffect(() => {
    const element = frame.current;
    const follow = (event: Event) => setHeight((event as CustomEvent<number>).detail);
    element?.addEventListener(HEIGHT, follow);
    return () => element?.removeEventListener(HEIGHT, follow);
  }, []);
  return (
    <iframe
      ref={frame}
      className={styles.frame}
      title="Components in your style"
      src={view === PATTERNS ? '/create/preview' : `/docs/components/${view}/preview`}
      style={height ? ({ '--preview-height': `${height}px` } as CSSProperties) : undefined}
      {...{ [LOOK]: look }}
    />
  );
}

export function Create({ colors, pages }: { colors: Colors; pages: PreviewPage[] }) {
  const theme = useTheme();
  const [device, setDevice] = useState<Device>('desktop');
  const [view, setView] = useState(PATTERNS);
  const look = Object.entries(vars(theme, colors))
    .map(([name, value]) => `${name}:${value}`)
    .join(';');
  const options = { pages, view, onView: setView };
  return (
    <div className={styles.create}>
      <aside className={styles.menu} aria-label="Your style">
        <div className={styles.scroll}>
          <div className={styles.head}>
            <h1 className="medo-text-heading-md">Create</h1>
            <PopoverTrigger>
              <Button variant="ghost" size="sm" startIcon={<Eye />}>
                Preview
              </Button>
              <Popover title="Preview" placement="bottom end">
                <PreviewOptions {...options} device={device} onDevice={setDevice} />
              </Popover>
            </PopoverTrigger>
          </div>
          <Controls theme={theme} colors={colors} />
        </div>
        <div className={styles.actions}>
          <More theme={theme} />
          <Code theme={theme} colors={colors} />
        </div>
      </aside>
      <div className={styles.bar}>
        <h1 className="medo-text-heading-md">Create</h1>
        <DialogTrigger>
          <Button variant="secondary" startIcon={<SlidersHorizontal />}>
            Customize
          </Button>
          <BottomSheet
            title="Your style"
            footer={(close) => (
              <Button size="lg" onPress={close}>
                Done
              </Button>
            )}
          >
            <div className={styles.sheet}>
              <Controls theme={theme} colors={colors} />
              <PreviewOptions {...options} />
              <More theme={theme} />
            </div>
          </BottomSheet>
        </DialogTrigger>
        <Code theme={theme} colors={colors} />
      </div>
      <Stage device={device}>
        <Frame view={view} look={look} />
      </Stage>
    </div>
  );
}
