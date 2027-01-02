/** Our recommendations for a color that does not pass, as cards to choose from. Each shows its own colors. */
'use client';

import { memo, type CSSProperties } from 'react';
import { Check } from 'lucide-react';
import { Badge, ChoiceCard, RadioGroup } from '@med-o/ui';
import type { Way } from './advice';
import { brandSteps, graySteps, painter, type Choice, type Mode, type Rules } from './check';
import { STEPS } from './math';
import styles from './colors.module.css';

/** The custom properties a choice sets: the two scales, and the tokens it changes. */
export function varsOf(choice: Choice, rules: Rules, mode: Mode) {
  const [primary, neutral] = [brandSteps(choice.brand, rules), graySteps(choice, rules)];
  const paint = painter(choice, rules);
  return Object.fromEntries([
    ...STEPS.flatMap((step, i) => [[`--medo-color-primary-${step}`, primary[i]], [`--medo-color-neutral-${step}`, neutral[i]]]),
    ...Object.keys(choice.tokens ?? {}).map((token) => [`--medo-color-${token.replaceAll('/', '-')}`, paint(token, mode)]),
  ]) as CSSProperties;
}

type Kind = 'theme' | 'base';
/** What the color is for, in Light and Dark: a button, a control, a bold area and a link, or main and quiet text. */
function Peek({ kind, choice, rules }: { kind: Kind; choice: Choice; rules: Rules }) {
  return (
    <span className={styles.peek} aria-hidden="true">
      {(['light', 'dark'] as const).map((mode) => (
        <span key={mode} data-theme={mode} style={varsOf(choice, rules, mode)}>
          {kind === 'theme' ? (
            <>
              <span className={styles.peekButton}>Save</span>
              <span className={styles.peekCheck}>
                <Check />
              </span>
              <span className={styles.peekArea}>Area</span>
              <span className={styles.peekLink}>Link</span>
            </>
          ) : (
            <>
              <span className={styles.peekText}>Main text</span>
              <span className={styles.peekQuiet}>Quiet text</span>
            </>
          )}
        </span>
      ))}
    </span>
  );
}

/** Drawn again only for other ways or another choice, not for every key that is typed beside it. */
export const Ways = memo(function Ways({ kind, label, ways, rules, value, onChange }: { kind: Kind; label: string; ways: Way[]; rules: Rules; value: string | null; onChange: (id: string) => void }) {
  return (
    <RadioGroup aria-label={label} value={value} onChange={onChange} className={styles.ways}>
      {ways.map((way, i) => (
        <ChoiceCard
          key={way.id}
          value={way.id}
          className={styles.card}
          badge={i === 0 && ways.length > 1 && <Badge size="sm">Best match</Badge>}
          description={
            <span className={styles.way}>
              <span>{way.text}</span>
              <Peek kind={kind} choice={way.choice} rules={rules} />
            </span>
          }
        >
          {way.title}
        </ChoiceCard>
      ))}
    </RadioGroup>
  );
});
