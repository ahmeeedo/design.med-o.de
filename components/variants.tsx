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
 * read as one list. “Show code” opens the code of the example over the whole width (show-code.tsx). Inline code in the text goes in backticks. Server component.
 */
import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react';
import { Stack } from '@med-o/ui';
import { ExampleFrame, type ExampleCodeProps, type ExampleSurface } from './component-example';
import { Heading, slugOf } from './heading';
import { RichText } from './rich-text';
import { ShowCode } from './show-code';
import styles from './variants.module.css';

type Layout = 'rows' | 'full';

export interface VariantProps extends ExampleCodeProps {
  title: string;
  /** What the variant is and when to use it. */
  body: string;
  surface?: ExampleSurface;
  /** The example. */
  children: ReactNode;
  /** Set by Variants. */
  layout?: Layout;
}

export function Variant({ title, body, surface, codeId, children, layout = 'rows' }: VariantProps) {
  const text = (
    <>
      <Heading level={3} id={`variant-${slugOf(title)}`} className="medo-text-heading-sm">
        {title}
      </Heading>
      <p className="medo-text-body-md medo-text-secondary">
        <RichText text={body} />
      </p>
    </>
  );
  const example = (
    <ExampleFrame surface={surface} codeId={codeId}>
      {children}
    </ExampleFrame>
  );
  if (layout === 'rows') {
    return (
      <div className={styles.rows} data-part="variant">
        {example}
        {codeId ? (
          <ShowCode codeId={codeId} name={title} className={styles.text}>
            {text}
          </ShowCode>
        ) : (
          <div className={styles.text}>{text}</div>
        )}
      </div>
    );
  }
  return (
    <div className={styles.full} data-part="variant">
      <div className={styles.text}>{text}</div>
      {codeId ? (
        <Stack gap="inline">
          {example}
          <ShowCode codeId={codeId} name={title} />
        </Stack>
      ) : (
        example
      )}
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
