/**
 * Do and don't, side by side: per side an example in a frame, the label with one sentence about the example, and the
 * rules as a list – checks for what to do, crosses for what to avoid.
 *
 *   <DoDont>
 *     <Do caption="Name the action with a verb."><Button>Save changes</Button></Do>
 *     <Dont caption="A label that needs its context."><Button>OK</Button></Dont>
 *   </DoDont>
 *
 * On a component page the rules come from the package manifest (usage.do, usage.dont), so Storybook and the site
 * show the same ones. Elsewhere the page passes them: rules={{ do: ['…'], dont: ['…'] }}; inline code goes in
 * backticks. A component a rule names is a link to its page. Without <Do> and <Dont> the block is the two lists alone. A sample that draws its own surface (a color
 * sample, a gap row) sets frame={false}.
 * Both frames are equally high and both labels and lists start on one line (subgrid). Below 640 px the sides follow
 * each other, each in one piece. Each list is named by its label, because the marks are hidden from screen readers.
 * Server component.
 */
import { Children, cloneElement, isValidElement, useId, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { Badge, List, ListItem } from '@med-o/ui';
import { ExampleFrame } from './component-example';
import { LinkedText } from './related-component';
import { RichText } from './rich-text';
import styles from './do-dont.module.css';

export interface DoDontRules {
  do?: string[];
  dont?: string[];
}

export interface DoDontSideProps {
  /** One sentence about the example: what it gets right, or what goes wrong. */
  caption?: string;
  /** false for a sample that draws its own surface. */
  frame?: boolean;
  /** The example. */
  children?: ReactNode;
}

/** What DoDont adds to a side: its rules, and the rows the block has, so both sides line up. */
interface Slots {
  rules?: string[];
  /** The component of the page: its own name is no link. */
  self?: string;
  rows?: { example: boolean; rules: boolean };
}

const SIDES = {
  do: { label: 'Do', tone: 'success', list: 'check' },
  dont: { label: 'Don’t', tone: 'danger', list: 'cross' },
} as const;

function Side({ side, caption, frame = true, children, rules = [], self, rows = { example: true, rules: true } }: DoDontSideProps & Slots & { side: keyof typeof SIDES }) {
  const id = useId();
  const { label, tone, list } = SIDES[side];
  return (
    <div className={styles.side}>
      {rows.example && (
        <div className={styles.example} data-part="example">
          {children && (frame ? <ExampleFrame>{children}</ExampleFrame> : children)}
        </div>
      )}
      <div className={styles.label}>
        <Badge id={id} tone={tone} size="sm">
          {label}
        </Badge>
        {caption && (
          <p className="medo-text-body-sm medo-text-secondary">
            <RichText text={caption} />
          </p>
        )}
      </div>
      {rows.rules &&
        (rules.length > 0 ? (
          <List type={list} size="md" aria-labelledby={id}>
            {rules.map((rule) => (
              <ListItem key={rule}>
                <LinkedText text={rule} self={self} />
              </ListItem>
            ))}
          </List>
        ) : (
          <div />
        ))}
    </div>
  );
}

export function Do(props: DoDontSideProps) {
  return <Side side="do" {...props} />;
}

export function Dont(props: DoDontSideProps) {
  return <Side side="dont" {...props} />;
}

export function DoDont({ rules = {}, self, children }: { rules?: DoDontRules; self?: string; children?: ReactNode }) {
  const sides = Children.toArray(children).filter((child): child is ReactElement<DoDontSideProps & Slots> => isValidElement(child));
  const given = { do: sides.find((child) => child.type === Do), dont: sides.find((child) => child.type === Dont) };
  if (sides.length !== (given.do ? 1 : 0) + (given.dont ? 1 : 0)) throw new Error('<DoDont> takes one <Do> and one <Dont>, nothing else.');
  const rows = {
    example: [given.do, given.dont].some((side) => side?.props.children),
    rules: Boolean(rules.do?.length || rules.dont?.length),
  };
  const count = 1 + Number(rows.example) + Number(rows.rules);
  return (
    <div className={styles.block} data-block="do-dont" style={{ '--_rows': count } as CSSProperties}>
      {given.do ? cloneElement(given.do, { rules: rules.do, self, rows }) : <Side side="do" rules={rules.do} self={self} rows={rows} />}
      {given.dont ? cloneElement(given.dont, { rules: rules.dont, self, rows }) : <Side side="dont" rules={rules.dont} self={self} rows={rows} />}
    </div>
  );
}
