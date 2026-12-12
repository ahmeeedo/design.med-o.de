/**
 * The Radio on its docs page: the Playground stage. A group needs its label and options, so the stage brings them:
 * the delivery options that the screen reader steps of the page name. The Playground passes the control values by
 * name (`size`, `orientation`, `isDisabled`, `isInvalid`). The group keeps its own selection: you change it by
 * pressing an option.
 */
'use client';

import { Radio, RadioGroup, type RadioGroupProps } from '@med-o/ui/radio';

/**
 * One group in the chosen size, direction and state. An invalid group starts without a selection, as a required
 * question that nobody answered – so the group mounts again when `isInvalid` changes, because `defaultValue` only
 * applies on mount.
 */
export function RadioPlayground({
  size = 'md',
  orientation = 'vertical',
  isDisabled = false,
  isInvalid = false,
}: {
  size?: RadioGroupProps['size'];
  orientation?: RadioGroupProps['orientation'];
  isDisabled?: boolean;
  isInvalid?: boolean;
}) {
  return (
    <RadioGroup
      key={isInvalid ? 'invalid' : 'valid'}
      label="Delivery"
      description="Choose one option."
      errorMessage="Choose a delivery option."
      defaultValue={isInvalid ? undefined : 'standard'}
      size={size}
      orientation={orientation}
      isDisabled={isDisabled}
      isInvalid={isInvalid}
    >
      <Radio value="standard" description="3–5 working days">
        Standard
      </Radio>
      <Radio value="express" description="Next working day">
        Express
      </Radio>
      <Radio value="pickup">Pick-up</Radio>
    </RadioGroup>
  );
}
