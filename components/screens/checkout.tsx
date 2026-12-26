/**
 * The screen Checkout: three steps on the left, what people buy on the right, the confirmation at the end. The total is
 * in sight in every step, and nothing on the page leads away from it but the logo.
 */
'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Anchor } from 'lucide-react';
import { Alert } from '@med-o/ui/alert';
import { Button, ButtonGroup } from '@med-o/ui/button';
import { Card } from '@med-o/ui/card';
import { Divider } from '@med-o/ui/divider';
import { Form } from '@med-o/ui/form';
import { Container, Stack } from '@med-o/ui/layout';
import { DescriptionItem, DescriptionList } from '@med-o/ui/list';
import { Radio, RadioGroup } from '@med-o/ui/radio';
import { Step, Stepper } from '@med-o/ui/stepper';
import { TextField } from '@med-o/ui/text-field';
import { ToastRegion } from '@med-o/ui/toast';

const STEPS = ['Address', 'Delivery', 'Check your order'];
const CHECK = STEPS.length - 1;
const ITEMS = [
  { name: 'Desk lamp', text: 'Black, 1 piece', price: 59 },
  { name: 'Notebook', text: 'Lined, 2 pieces', price: 17 },
];
const SPEEDS = { standard: { name: 'Standard', time: '3 to 5 days', price: 0 }, express: { name: 'Express', time: 'Tomorrow', price: 9.9 } };
const PAYMENTS = { invoice: 'Invoice, 14 days', transfer: 'Bank transfer' };

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' });

/** Stands for the request to your server. */
const placeOrder = () => new Promise<void>((resolve) => setTimeout(resolve, 1000));

function Line({ name, text, price, isTotal }: { name: string; text?: string; price: number; isTotal?: boolean }) {
  return (
    <Stack direction="horizontal" justify="between" className={isTotal ? 'medo-text-label-lg' : 'medo-text-body-sm'}>
      <span>
        {name}
        {text && (
          <span className="medo-text-secondary" style={{ display: 'block' }}>
            {text}
          </span>
        )}
      </span>
      <span>{price ? money.format(price) : 'Free'}</span>
    </Stack>
  );
}

export function CheckoutScreen() {
  const [step, setStep] = useState(0);
  const [isChanging, setIsChanging] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [address, setAddress] = useState({ name: '', street: '', postcode: '', city: '' });
  const [speed, setSpeed] = useState<keyof typeof SPEEDS>('standard');
  const [payment, setPayment] = useState<keyof typeof PAYMENTS>('invoice');
  const heading = useRef<HTMLHeadingElement>(null);
  const hasMoved = useRef(false);
  const total = ITEMS.reduce((sum, item) => sum + item.price, SPEEDS[speed].price);

  // After a step the focus goes to its heading.
  useEffect(() => {
    if (hasMoved.current) heading.current?.focus();
    hasMoved.current = false;
  }, [step, isDone]);
  const go = (next: number, changing = false) => {
    hasMoved.current = true;
    setIsChanging(changing);
    setStep(next);
  };
  const next = () => go(isChanging ? CHECK : step + 1);

  const field = (name: keyof typeof address) => ({
    name,
    isRequired: true,
    value: address[name],
    onChange: (value: string) => setAddress((all) => ({ ...all, [name]: value })),
  });
  const buttons = (label: string) => (
    <ButtonGroup context="content">
      <Button type="submit">{label}</Button>
      {step > 0 && (
        <Button variant="secondary" onPress={() => go(step - 1)}>
          Back
        </Button>
      )}
    </ButtonGroup>
  );
  const answers = (index: number, title: string, children: ReactNode) => (
    <Card
      title={title}
      density="compact"
      headerActions={
        <Button variant="ghost" size="sm" aria-label={`Change ${title.toLowerCase()}`} onPress={() => go(index, true)}>
          Change
        </Button>
      }
    >
      <DescriptionList>{children}</DescriptionList>
    </Card>
  );

  const title = (
    <h2 ref={heading} tabIndex={-1} className="medo-text-heading-md">
      {isDone ? 'Thank you, your order is on its way' : STEPS[step]}
      {!isDone && <span className="medo-visually-hidden">{`, step ${step + 1} of ${STEPS.length}`}</span>}
    </h2>
  );

  return (
    <>
      <Container as="header" size="lg" style={{ paddingBlock: 'var(--medo-space-6)' }}>
        <Stack direction="horizontal" align="center">
          <Anchor aria-hidden="true" color="var(--medo-color-text-brand)" />
          <h1 className="medo-text-heading-sm">Harbor checkout</h1>
        </Stack>
      </Container>
      <Container as="main" size="lg" style={{ paddingBlockEnd: 'var(--medo-layout-gap-section)' }}>
        {!isDone && (
          <Stepper aria-label="Checkout" current={step}>
            {STEPS.map((label, index) => (
              <Step key={label} onPress={() => go(index)}>
                {label}
              </Step>
            ))}
          </Stepper>
        )}
        {/* Side by side while both have room, below each other on a phone. */}
        <Stack direction="horizontal" gap="group" align="start" wrap style={{ marginBlockStart: 'var(--medo-layout-gap-group)' }}>
          <Stack gap="group" style={{ flex: '3 1 var(--medo-size-width-2xl)', minInlineSize: 0 }}>
            {title}
            {isDone && (
              <Alert tone="success" title="Order 1043 is placed">
                {`We sent the confirmation to your inbox. It arrives ${speed === 'express' ? 'tomorrow' : 'in 3 to 5 days'}.`}
              </Alert>
            )}

            {!isDone && step === 0 && (
              <Form key="address" className="medo-stack medo-gap-fields" onSave={next}>
                <TextField label="Name" autoComplete="name" errorMessage="Enter your name." {...field('name')} />
                <TextField label="Street and number" autoComplete="street-address" errorMessage="Enter the street and the number." {...field('street')} />
                <TextField
                  label="Postcode"
                  autoComplete="postal-code"
                  inputMode="numeric"
                  pattern="[0-9]{5}"
                  errorMessage="Enter a postcode with 5 digits, such as 12345."
                  {...field('postcode')}
                />
                <TextField label="City" autoComplete="address-level2" errorMessage="Enter the city." {...field('city')} />
                {buttons('Continue')}
              </Form>
            )}

            {!isDone && step === 1 && (
              <Form key="delivery" className="medo-stack medo-gap-fields" onSave={next}>
                <RadioGroup label="Delivery" value={speed} onChange={(value) => setSpeed(value as keyof typeof SPEEDS)}>
                  {Object.entries(SPEEDS).map(([id, option]) => (
                    <Radio key={id} value={id} description={`${option.time}, ${option.price ? money.format(option.price) : 'free'}`}>
                      {option.name}
                    </Radio>
                  ))}
                </RadioGroup>
                <RadioGroup label="Payment" value={payment} onChange={(value) => setPayment(value as keyof typeof PAYMENTS)}>
                  {Object.entries(PAYMENTS).map(([id, name]) => (
                    <Radio key={id} value={id}>
                      {name}
                    </Radio>
                  ))}
                </RadioGroup>
                {buttons('Continue')}
              </Form>
            )}

            {!isDone && step === CHECK && (
              <Form
                key="check"
                className="medo-stack medo-gap-fields"
                onSave={async () => {
                  await placeOrder();
                  hasMoved.current = true;
                  setIsDone(true);
                }}
              >
                {({ isPending }) => (
                  <>
                    {answers(
                      0,
                      'Address',
                      <>
                        <DescriptionItem term="Name">{address.name}</DescriptionItem>
                        <DescriptionItem term="Address">{`${address.street}, ${address.postcode} ${address.city}`}</DescriptionItem>
                      </>,
                    )}
                    {answers(
                      1,
                      'Delivery',
                      <>
                        <DescriptionItem term="Delivery">{`${SPEEDS[speed].name}, ${SPEEDS[speed].time.toLowerCase()}`}</DescriptionItem>
                        <DescriptionItem term="Payment">{PAYMENTS[payment]}</DescriptionItem>
                      </>,
                    )}
                    {buttons(isPending ? 'Placing your order…' : `Order for ${money.format(total)}`)}
                  </>
                )}
              </Form>
            )}
          </Stack>

          <Card title="Your order" headingLevel={2} variant="filled" style={{ flex: '1 1 var(--medo-size-width-md)' }}>
            <Stack>
              {ITEMS.map((item) => (
                <Line key={item.name} {...item} />
              ))}
              <Line name={`Delivery, ${SPEEDS[speed].name.toLowerCase()}`} price={SPEEDS[speed].price} />
              <Divider />
              <Line name="Total" price={total} isTotal />
            </Stack>
          </Card>
        </Stack>
      </Container>
      <ToastRegion />
    </>
  );
}
