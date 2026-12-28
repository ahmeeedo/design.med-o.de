/**
 * A picture of a component: HTML that a script has drawn with the installed package before the build
 * (scripts/previews.mjs, scripts/overlay-pictures.mjs). It takes no focus and no press and is hidden from screen
 * readers, so whatever it stands next to has to say the same in words or as the live component. `size="sm"` for the
 * cards of the overview, `md` for the example frames. Server component.
 */
import styles from './component-picture.module.css';

export function ComponentPicture({ html, wide = false, size, className }: { html: string; wide?: boolean; size: 'sm' | 'md'; className?: string }) {
  return (
    <div
      // The small pictures of the overview show the sizes of the desktop on a phone too, or they would not fit.
      className={[styles.picture, styles[size], size === 'sm' && 'medo-keep-size', wide && styles.wide, className].filter(Boolean).join(' ')}
      aria-hidden="true"
      inert
      data-pagefind-ignore="all"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
