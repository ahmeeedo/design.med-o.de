/**
 * A heading that is a link to itself: a click puts its address into the URL and copies it (heading-links.tsx), so a
 * rule can be sent to somebody as it stands. The words are the link, so there is nothing extra to read out; the number
 * sign that shows it stands only for the eye, on hover and focus. Without an id it is a plain heading. Every heading of
 * a docs page is one of these: "##" and "###" through the MDX maps, and the headings the blocks render.
 */
import type { ReactNode } from 'react';
import styles from './heading.module.css';

export interface HeadingProps {
  level: 2 | 3;
  id?: string;
  className?: string;
  /** For names in code. */
  translate?: 'no';
  children?: ReactNode;
}

export function Heading({ level, id, children, ...props }: HeadingProps) {
  const Tag = `h${level}` as const;
  return (
    <Tag id={id} {...props}>
      {id ? (
        <a href={`#${id}`} className={styles.link} data-heading-link="">
          {children}
        </a>
      ) : (
        children
      )}
    </Tag>
  );
}

/** "Light and Dark" to "light-and-dark". Letters and digits of every script stay, the rest becomes one hyphen. */
export const slugOf = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '');
