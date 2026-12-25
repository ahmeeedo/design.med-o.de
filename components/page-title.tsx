/**
 * The title of a page – the h1 – in one style on every page type of this site: display-lg, display-md below 640 px,
 * the style of a content page (Typography, "Choosing a style"; an app screen uses heading-xl). The home page keeps
 * its hero title.
 */
import type { ComponentProps, ReactNode } from 'react';
import styles from './page-title.module.css';

export function PageTitle({ children, className, ...props }: Omit<ComponentProps<'h1'>, 'children'> & { children: ReactNode }) {
  return (
    <h1 {...props} className={['medo-text-display-lg', styles.title, className].filter(Boolean).join(' ')}>
      {children}
    </h1>
  );
}
