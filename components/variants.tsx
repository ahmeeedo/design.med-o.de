/**
 * The variants of a component, one after the other: per variant a title, one or two sentences and the live example.
 *
 *   <Variants>
 *     <Variant title="Primary" body="The main action of an area.">…example…</Variant>
 *   </Variants>
 *
 * layout="rows" (default): the example in a column of 320 px with the text beside it – for small components. Below
 * 640 px the text goes under the example. layout="full": title and text above an example as wide as the column –
 * for components that need the width (a table, a banner, a header). One layout per block, so the variants of a page
 * read as one list. Inline code in the text goes in backticks. Server component.
 */
import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react';
import { Example, type ExampleSurface } from './component-example';
import { RichText } from './rich-text';
import styles from './variants.module.css';

type Layout = 'rows' | 'full';

export interface VariantProps {
  title: string;
  /** What the variant is and when to use it. */
  body: string;
  surface?: ExampleSurface;
  /** The example. */
  children: ReactNode;
  /** Set by Variants. */
  layout?: Layout;
}

export function Variant({ title, body, surface, children, layout = 'rows' }: VariantProps) {
  const text = (
    <div className={styles.text}>
      <h3 className="medo-text-heading-sm">{title}</h3>
      <p className="medo-text-body-md medo-text-secondary">
        <RichText text={body} />
      </p>
    </div>
  );
  const example = <Example surface={surface}>{children}</Example>;
  return (
    <div className={styles[layout]} data-part="variant">
      {layout === 'rows' ? example : text}
      {layout === 'rows' ? text : example}
    </div>
  );
}

export function Variants({ layout = 'rows', children }: { layout?: Layout; children: ReactNode }) {
  const variants = Children.toArray(children).filter((child): child is ReactElement<VariantProps> => isValidElement(child));
  if (variants.some((child) => child.type !== Variant)) throw new Error('<Variants> takes <Variant> elements only.');
  return (
    <div className={layout === 'rows' ? styles.listOfRows : styles.listOfFull} data-block="variants">
      {variants.map((child) => cloneElement(child, { layout }))}
    </div>
  );
}
