/**
 * The states of a component side by side: per state the live component in a frame, its name and one sentence.
 *
 *   <States>
 *     <State name="Default" text="Ready to use."><Button>Save changes</Button></State>
 *     <State name="Hover" text="…" target=".medo-button"><Button>Save changes</Button></State>
 *     <State name="Disabled" text="…"><Button isDisabled>Save changes</Button></State>
 *   </States>
 *
 * The order is the same on every page (ORDER); a state that is unknown or out of order fails the build. Leave out
 * what the component does not have. Hover, Pressed and Focus come from the pointer and the keyboard, so nobody can
 * set them with a prop: `target` names the element that gets the attribute of the state (state-frame.tsx). Every
 * other state is set by the props of the example. `<States wide>` shows one state per row on a phone, for an example
 * that keeps its width there (five stars to choose, the boxes of a code). The examples are pictures: the Playground
 * is the one to try, and the sentence says the same to a screen reader. Inline code in the text goes in backticks.
 * Server component.
 */
import { Children, isValidElement, type ReactElement, type ReactNode } from 'react';
import { RichText } from './rich-text';
import { StateFrame } from './state-frame';
import styles from './states.module.css';

const ORDER = ['Default', 'Hover', 'Pressed', 'Focus', 'Selected', 'Disabled', 'Read-only', 'Invalid', 'Pending', 'Loading', 'Empty', 'Error', 'Long text'] as const;

/** The states no prop can set, with the attributes the CSS reads. A text field shows its focus for the pointer too. */
const ATTRIBUTES: Partial<Record<StateName, string>> = { Hover: 'data-hovered', Pressed: 'data-pressed', Focus: 'data-focus-visible data-focused' };

export type StateName = (typeof ORDER)[number];

export interface StateProps {
  name: StateName;
  /** What changes, or what it means for the person. */
  text: string;
  /** For Hover, Pressed and Focus: a CSS selector inside the example. */
  target?: string;
  /** The example. */
  children: ReactNode;
}

export function State({ name, text, target, children }: StateProps) {
  const attribute = ATTRIBUTES[name];
  if (Boolean(attribute) !== Boolean(target)) {
    throw new Error(`<State name="${name}">: ${attribute ? 'name the element that shows it with target' : 'set it with a prop of the example, not with target'}.`);
  }
  return (
    <div role="listitem" className={styles.state} data-part="state">
      <StateFrame className={styles.frame} name={name} attribute={attribute} target={target}>
        {children}
      </StateFrame>
      <div>
        <p className="medo-text-label-md-strong">{name}</p>
        <p className="medo-text-body-sm medo-text-secondary">
          <RichText text={text} />
        </p>
      </div>
    </div>
  );
}

export function States({ wide, children }: { wide?: boolean; children: ReactNode }) {
  const states = Children.toArray(children).filter((child): child is ReactElement<StateProps> => isValidElement(child));
  if (states.some((child) => child.type !== State)) throw new Error('<States> takes <State> elements only.');
  const places = states.map((child) => ORDER.indexOf(child.props.name));
  if (places.some((place, index) => place < 0 || place <= (places[index - 1] ?? -1))) {
    throw new Error(`<States>: found ${states.map((child) => child.props.name).join(', ')}; the order is ${ORDER.join(', ')}, each at most once.`);
  }
  return (
    // Roles instead of <ul>: the prose styles keep a <ul> as narrow as running text, and these are pictures.
    <div role="list" className={wide ? `${styles.states} ${styles.wide}` : styles.states} data-block="states">
      {states}
    </div>
  );
}
