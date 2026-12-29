/**
 * The screen Checkout: the steps on one side, what people buy on the other, with the total in sight all the time. On a
 * phone the order is a line at the top that opens. Nothing leads away from the page but the way back.
 */
'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, CircleCheck, CreditCard, FileText, Landmark, Lock } from 'lucide-react';
import { MOBILE_QUERY, useMediaQuery } from '@med-o/ui';
import { Accordion, AccordionItem } from '@med-o/ui/accordion';
import { Button } from '@med-o/ui/button';
import { Divider } from '@med-o/ui/divider';
import { Form } from '@med-o/ui/form';
import { Image } from '@med-o/ui/image';
import { Stack } from '@med-o/ui/layout';
import { NumberField } from '@med-o/ui/number-field';
import { Radio, RadioGroup } from '@med-o/ui/radio';
import { Step, Stepper } from '@med-o/ui/stepper';
import { TextField } from '@med-o/ui/text-field';
import { ToastRegion } from '@med-o/ui/toast';
import { Logo } from './logo';

const STEPS = [
  { name: 'Address', title: 'Where should it go?', next: 'Continue to delivery' },
  { name: 'Delivery', title: 'How should it arrive?', next: 'Check the order' },
  { name: 'Review', title: 'Is everything right?', next: '' },
];
const REVIEW = STEPS.length - 1;
const ITEMS = [
  { name: 'Desk lamp', text: 'Black', count: 1, price: 59, picture: '/example-pictures/desk-lamp.svg' },
  { name: 'Notebook', text: 'Lined, A5', count: 2, price: 8.5, picture: '/example-pictures/notebook.svg' },
];
const DELIVERIES = [
  { id: 'standard', name: 'Standard', text: 'Arrives Thu, Dec 3', price: 0 },
  { id: 'express', name: 'Express', text: 'Arrives tomorrow, Nov 28', price: 9.9 },
];
const PAYMENTS = [
  { id: 'card', name: 'Card', text: 'You enter it on the page of the payment service.', icon: <CreditCard /> },
  { id: 'transfer', name: 'Bank transfer', text: 'We send the order when the money is here.', icon: <Landmark /> },
  { id: 'invoice', name: 'Invoice', text: 'You pay within 14 days.', icon: <FileText /> },
];

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' });
const price = (amount: number) => (amount ? money.format(amount) : 'Free');

/** Stands for the request to your server. */
const placeOrder = () => new Promise<void>((resolve) => setTimeout(resolve, 1000));

const line = 'var(--medo-border-width-thin) solid var(--medo-color-border-default)';
const box = { border: line, borderRadius: 'var(--medo-radius-lg)', background: 'var(--medo-color-surface-default)' };

/** Options to compare, one per row: name and text at the start, a price or an icon at the end. The whole row is pressable. */
function Options({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: string; name: string; text: string; end: ReactNode }[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <RadioGroup label={label} value={value} onChange={onChange}>
      <div style={{ ...box, overflow: 'hidden' }}>
        {options.map((option, index) => (
          <Stack
            key={option.id}
            direction="horizontal"
            align="center"
            justify="between"
            onClick={() => onChange(option.id)}
            style={{
              padding: 'var(--medo-space-4)',
              cursor: 'pointer',
              borderBlockStart: index ? line : undefined,
              background: option.id === value ? 'var(--medo-color-surface-brand-subtle)' : undefined,
            }}
          >
            <Radio value={option.id} description={option.text}>
              {option.name}
            </Radio>
            <span className="medo-text-label-md">{option.end}</span>
          </Stack>
        ))}
      </div>
    </RadioGroup>
  );
}

/** What people buy. The quantities can change until the order is placed: then `onCount` is gone, and they are text. */
function Summary({
  counts,
  onCount,
  delivery,
  total,
}: {
  counts: number[];
  onCount?: (index: number, count: number) => void;
  delivery: number;
  total: number;
}) {
  const row = (name: string, value: string) => (
    <Stack direction="horizontal" justify="between" className="medo-text-body-sm">
      <span className="medo-text-secondary">{name}</span>
      <span>{value}</span>
    </Stack>
  );
  return (
    <Stack gap="content">
      {ITEMS.map((item, index) => (
        <Stack key={item.name} direction="horizontal" gap="content">
          <Image src={item.picture} alt="" ratio="1:1" style={{ inlineSize: 'var(--medo-size-width-3xs)', flex: 'none' }} />
          <Stack gap="inline" style={{ flex: 1, minInlineSize: 0 }}>
            {/* The price stands beside the name only, so the quantity has the whole width on a phone. */}
            <Stack direction="horizontal" gap="content" justify="between">
              <span>
                <span className="medo-text-label-md" style={{ display: 'block' }}>
                  {item.name}
                </span>
                <span className="medo-text-body-sm medo-text-secondary">{onCount ? item.text : `${item.text}, quantity ${counts[index]}`}</span>
              </span>
              <span className="medo-text-label-md">{price(item.price * counts[index])}</span>
            </Stack>
            {onCount && (
              <NumberField
                showButtons
                size="sm"
                aria-label={`Quantity of ${item.name}`}
                minValue={1}
                maxValue={10}
                value={counts[index]}
                // An empty field is NaN. The last quantity stays then.
                onChange={(count) => onCount(index, count || counts[index])}
              />
            )}
          </Stack>
        </Stack>
      ))}
      <Divider isDecorative />
      <Stack gap="inline">
        {row('Subtotal', price(total - delivery))}
        {row('Delivery', price(delivery))}
      </Stack>
      <Divider isDecorative />
      <Stack direction="horizontal" justify="between" align="baseline">
        <span className="medo-text-label-lg">
          Total <span className="medo-text-caption medo-text-secondary">with VAT</span>
        </span>
        <span className="medo-text-heading-md">{price(total)}</span>
      </Stack>
    </Stack>
  );
}

export function CheckoutScreen() {
  const isPhone = useMediaQuery(MOBILE_QUERY);
  const [step, setStep] = useState(0);
  const [isChanging, setIsChanging] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [values, setValues] = useState({ email: '', name: '', street: '', postcode: '', city: '' });
  const [counts, setCounts] = useState(ITEMS.map((item) => item.count));
  const [deliveryId, setDeliveryId] = useState('standard');
  const [paymentId, setPaymentId] = useState('card');
  const heading = useRef<HTMLHeadingElement>(null);
  const hasMoved = useRef(false);

  const delivery = DELIVERIES.find((option) => option.id === deliveryId)!;
  const payment = PAYMENTS.find((option) => option.id === paymentId)!;
  const total = ITEMS.reduce((sum, item, index) => sum + item.price * counts[index], delivery.price);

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
  const next = () => go(isChanging ? REVIEW : step + 1);

  const field = (name: keyof typeof values) => ({
    name,
    size: 'lg' as const,
    isRequired: true,
    value: values[name],
    onChange: (value: string) => setValues((all) => ({ ...all, [name]: value })),
  });
  const title = (text: string) => (
    <h2 ref={heading} tabIndex={-1} className="medo-text-heading-lg" style={{ outline: 'none' }}>
      {text}
    </h2>
  );
  const review = [
    { name: 'Contact', text: values.email, step: 0 },
    { name: 'Address', text: `${values.name}, ${values.street}, ${values.postcode} ${values.city}`, step: 0 },
    { name: 'Delivery', text: `${delivery.name}. ${delivery.text}`, step: 1 },
    { name: 'Payment', text: payment.name, step: 1 },
  ];

  const steps = (
    <>
      <Stepper aria-label="Checkout" current={step}>
        {STEPS.map(({ name }, index) => (
          <Step key={name} onPress={() => go(index)}>
            {name}
          </Step>
        ))}
      </Stepper>
      <Form
        key={step}
        className="medo-stack medo-gap-fields"
        onSave={
          step < REVIEW
            ? next
            : async () => {
                await placeOrder();
                hasMoved.current = true;
                setIsDone(true);
              }
        }
      >
        {({ isPending }) => (
          <>
            {title(STEPS[step].title)}
            {step === 0 && (
              <>
                <TextField
                  label="Email"
                  type="email"
                  autoComplete="email"
                  description="For the confirmation and the delivery."
                  errorMessage="Enter an email address such as name@example.com."
                  {...field('email')}
                />
                <TextField label="Name" autoComplete="name" errorMessage="Enter your name." {...field('name')} />
                <TextField label="Street and number" autoComplete="street-address" errorMessage="Enter the street and the number." {...field('street')} />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 'var(--medo-layout-gap-content)', alignItems: 'start' }}>
                  <TextField
                    label="Postcode"
                    autoComplete="postal-code"
                    inputMode="numeric"
                    pattern="[0-9]{5}"
                    errorMessage="Enter 5 digits."
                    {...field('postcode')}
                  />
                  <TextField label="City" autoComplete="address-level2" errorMessage="Enter the city." {...field('city')} />
                </div>
              </>
            )}
            {step === 1 && (
              <>
                <Options
                  label="Delivery"
                  value={deliveryId}
                  onChange={setDeliveryId}
                  options={DELIVERIES.map((option) => ({ ...option, end: price(option.price) }))}
                />
                <Options label="Payment" value={paymentId} onChange={setPaymentId} options={PAYMENTS.map((option) => ({ ...option, end: option.icon }))} />
              </>
            )}
            {step === REVIEW && (
              <div style={box}>
                {review.map((answer, index) => (
                  <Stack
                    key={answer.name}
                    direction="horizontal"
                    align="center"
                    justify="between"
                    style={{ padding: 'var(--medo-space-4)', borderBlockStart: index ? line : undefined }}
                  >
                    <span style={{ minInlineSize: 0 }}>
                      <span className="medo-text-caption medo-text-secondary" style={{ display: 'block' }}>
                        {answer.name}
                      </span>
                      <span className="medo-text-body-sm">{answer.text}</span>
                    </span>
                    <Button variant="text" size="sm" aria-label={`Change ${answer.name.toLowerCase()}`} onPress={() => go(answer.step, true)}>
                      Change
                    </Button>
                  </Stack>
                ))}
              </div>
            )}
            <Button type="submit" size="lg">
              {step < REVIEW ? (isChanging ? 'Save the change' : STEPS[step].next) : isPending ? 'Placing your order…' : `Order now for ${price(total)}`}
            </Button>
            {step > 0 ? (
              <div style={{ textAlign: 'center' }}>
                <Button variant="text" startIcon={<ArrowLeft />} onPress={() => go(step - 1)}>
                  {`Back to ${STEPS[step - 1].name.toLowerCase()}`}
                </Button>
              </div>
            ) : (
              <Stack direction="horizontal" align="center" justify="center" className="medo-text-caption medo-text-secondary">
                <Lock aria-hidden="true" size={14} />
                Encrypted. 30 days to send it back.
              </Stack>
            )}
          </>
        )}
      </Form>
    </>
  );

  const summary = (
    <Summary
      counts={counts}
      onCount={isDone ? undefined : (index, count) => setCounts((all) => all.map((old, at) => (at === index ? count : old)))}
      delivery={delivery.price}
      total={total}
    />
  );

  const confirmation = (
    <Stack gap="fields">
      <CircleCheck aria-hidden="true" size={48} color="var(--medo-color-feedback-success-text)" />
      <div>
        {title(`Thank you, ${values.name.split(' ')[0]}`)}
        <p className="medo-text-body-md medo-text-secondary">{`Your order 1043 is placed. We sent the confirmation to ${values.email}.`}</p>
      </div>
      <Stack gap="inline" style={{ ...box, padding: 'var(--medo-space-4)' }}>
        <span className="medo-text-label-md">{delivery.text}</span>
        <span className="medo-text-body-sm medo-text-secondary">{review[1].text}</span>
      </Stack>
    </Stack>
  );

  return (
    <div style={{ display: 'flex', flexDirection: isPhone ? 'column' : 'row', minBlockSize: '100dvh' }}>
      <main style={{ flex: 1, minInlineSize: 0, padding: isPhone ? 'var(--medo-space-4)' : 'var(--medo-space-8)' }}>
        <Stack gap="fields" style={{ maxInlineSize: 'var(--medo-size-width-4xl)', marginInlineStart: 'auto' }}>
          <h1>
            <Logo />
            <span className="medo-visually-hidden"> checkout</span>
          </h1>
          {isPhone && (
            <Accordion expandAll={false} headingLevel={2}>
              <AccordionItem id="order" title="Your order" badge={price(total)}>
                {summary}
              </AccordionItem>
            </Accordion>
          )}
          {isDone ? confirmation : steps}
        </Stack>
      </main>
      {!isPhone && (
        <aside
          aria-label="Your order"
          style={{ flex: '0 0 42%', padding: 'var(--medo-space-8)', borderInlineStart: line, background: 'var(--medo-color-surface-subtle)' }}
        >
          <div style={{ position: 'sticky', insetBlockStart: 'var(--medo-space-8)', maxInlineSize: 'var(--medo-size-width-2xl)' }}>
            <h2 className="medo-text-heading-sm" style={{ marginBlockEnd: 'var(--medo-space-6)' }}>
              Your order
            </h2>
            {summary}
          </div>
        </aside>
      )}
      <ToastRegion />
    </div>
  );
}
