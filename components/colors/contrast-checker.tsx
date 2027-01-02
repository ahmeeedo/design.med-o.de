/**
 * Contrast checker: the ratio first, so it stays in view while the colors below it change, then the foreground at the
 * left and the background at the right, what would help when they fail, and what the ratio is good for. The card with
 * the ratio keeps its height, or the colors would move away under the pointer that drags them. The levels are those of WCAG 2.2: text 4.5 (AA) and 7 (AAA), large text 3 and 4.5, and icons and the parts of
 * controls 3, for which there is no AAA.
 */
'use client';

import { useRef, useState } from 'react';
import { ArrowLeftRight, Check, Heart, X } from 'lucide-react';
import { Alert, Badge, Button, Card, ColorSwatch, Slider } from '@med-o/ui';
import { fixes } from './advice';
import { ratioOf } from './check';
import { ColorInput } from './color-input';
import { Explained } from './explained';
import { useKept } from './kept';
import { atLightness, partsOf } from './math';
import { Spoken } from './spoken';
import styles from './colors.module.css';

function ColorCard({ title, value, onChange }: { title: string; value: string; onChange: (hex: string) => void }) {
  // Hue and strength of the color that was chosen: the slider only makes it lighter or darker, also back from black.
  const [tone, setTone] = useState(() => partsOf(value));
  const [set, setSet] = useState(value);
  if (set !== value) {
    setSet(value);
    setTone(partsOf(value));
  }
  return (
    <Card title={title} headingLevel={2}>
      <div className="medo-stack medo-gap-fields">
        <div className={styles.area} style={{ background: value }} />
        <ColorInput label={`${title} color`} value={value} onChange={onChange} />
        <Slider
          label={`${title} lightness`}
          value={Math.round(tone.L * 100)}
          onChange={(next) => {
            const L = Number(next) / 100;
            const hex = atLightness(L, tone.c, tone.h).toUpperCase();
            setTone({ ...tone, L });
            setSet(hex);
            onChange(hex);
          }}
        />
      </div>
    </Card>
  );
}

const Level = ({ name, needs, value }: { name: string; needs: number; value: number }) => (
  <li>
    <span className="medo-text-label-md">{name}</span>
    <span className="medo-text-body-sm medo-text-secondary">{`${needs} : 1`}</span>
    <Badge size="sm" tone={value >= needs ? 'success' : 'danger'} icon={value >= needs ? <Check /> : <X />}>
      {value >= needs ? 'Passes' : 'Fails'}
    </Badge>
  </li>
);

export function ContrastChecker() {
  const [front, setFront] = useKept('front', '#005F54');
  const [back, setBack] = useKept('back', '#FFFFFF');
  const value = ratioOf(front, back);
  const ways = fixes(front, back);
  const colors = { color: front, background: back };
  const verdict = value >= 4.5 ? 'Meets the minimum' : value >= 3 ? 'Enough for large text and icons only' : 'Below the minimum';
  // The buttons that fix a pair leave with the press, so focus moves on to the result.
  const outcome = useRef<HTMLDivElement>(null);
  return (
    <div className="medo-stack medo-gap-items">
      <Card
        title={
          <Explained about="About the contrast ratio" text="How far two colors lie apart in brightness, from 1 : 1 for the same color to 21 : 1 for black on white. The higher the number, the easier it is to read.">
            Contrast ratio
          </Explained>
        }
        headingLevel={2}
        className={styles.result}
        headerActions={
          <Button
            variant="secondary"
            size="sm"
            startIcon={<ArrowLeftRight />}
            onPress={() => {
              setFront(back);
              setBack(front);
            }}
          >
            Swap the colors
          </Button>
        }
      >
        <Spoken>{`${value.toFixed(2)} : 1. ${verdict}.`}</Spoken>
        <div ref={outcome} tabIndex={-1} className={styles.ratio}>
          <p className={`medo-text-display-lg ${styles.number}`}>{`${value.toFixed(2)} : 1`}</p>
          <Alert tone={value >= 4.5 ? 'success' : value >= 3 ? 'warning' : 'danger'} title={verdict}>
            {value >= 4.5
              ? 'WCAG 2.2 AA asks for 4.5\u00a0:\u00a01. This pair works for text of every size, and for icons.'
              : value >= 3
                ? 'WCAG 2.2 AA asks for 4.5\u00a0:\u00a01. Text below 24 px is hard to read for many people.'
                : 'WCAG 2.2 AA asks for 4.5\u00a0:\u00a01, and even large text and icons need 3\u00a0:\u00a01.'}
          </Alert>
        </div>
      </Card>
      <div className={styles.pair}>
        <ColorCard title="Foreground" value={front} onChange={setFront} />
        <ColorCard title="Background" value={back} onChange={setBack} />
      </div>
      {ways.length > 0 && (
        <Card title="What makes it work" subtitle="Each of these changes one color and reaches 4.5 : 1." headingLevel={2}>
          <div className={styles.row}>
            {ways.map((way) => (
              <Button
                key={way.id}
                variant="secondary"
                size="sm"
                startIcon={<ColorSwatch color={way.id === 'back' ? way.back : way.front} size="xs" shape="circle" aria-hidden="true" />}
                onPress={() => {
                  setFront(way.front);
                  setBack(way.back);
                  outcome.current?.focus();
                }}
              >
                {way.id === 'ink' ? `${way.front === '#FFFFFF' ? 'White' : 'Black'} as foreground` : way.id === 'front' ? `${way.front} as foreground` : `${way.back} as background`}
              </Button>
            ))}
          </div>
        </Card>
      )}
      <div className={styles.uses}>
        <Card
          title={
            <Explained about="About AA and AAA" text="AA and AAA are levels of WCAG, the standard for accessible websites. AA is the minimum most laws ask for. AAA is stricter and helps people with low vision.">
              Normal text
            </Explained>
          }
          subtitle="Body text, labels, links." headingLevel={3}>
          <div className={styles.use} style={colors}>
            <p className="medo-text-body-md">The quick brown fox jumps over the lazy dog.</p>
          </div>
          <ul className={styles.levels}>
            <Level name="AA" needs={4.5} value={value} />
            <Level name="AAA" needs={7} value={value} />
          </ul>
        </Card>
        <Card title="Large text" subtitle="From 24 px, or from 19 px in bold." headingLevel={3}>
          <div className={styles.use} style={colors}>
            <p className="medo-text-heading-lg">The quick brown fox</p>
          </div>
          <ul className={styles.levels}>
            <Level name="AA" needs={3} value={value} />
            <Level name="AAA" needs={4.5} value={value} />
          </ul>
        </Card>
        <Card
          title={
            <Explained about="About icons and controls" text="Everything people need to see to use a page, apart from text. WCAG asks for 3 : 1 here and has no AAA level for it. Pure decoration needs no contrast.">
              Icons and controls
            </Explained>
          }
          subtitle="Icons, borders of fields, the focus ring." headingLevel={3}>
          <div className={styles.use} style={colors} aria-hidden="true">
            <Heart />
            <span className={styles.field}>Text field</span>
          </div>
          <ul className={styles.levels}>
            <Level name="AA" needs={3} value={value} />
          </ul>
        </Card>
      </div>
    </div>
  );
}
