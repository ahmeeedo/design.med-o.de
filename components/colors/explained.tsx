/** A heading or a label with an explanation behind an info button: what the word means, for people who meet it first. */
import type { ReactNode } from 'react';
import { Toggletip } from '@med-o/ui';
import styles from './colors.module.css';

export function Explained({ children, about, text }: { children: string; /** Names the button: “About the steps”. */ about: string; text: ReactNode }) {
  return (
    <span className={styles.explained}>
      <span>{children}</span>
      <Toggletip aria-label={about}>{text}</Toggletip>
    </span>
  );
}
