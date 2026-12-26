/**
 * The live example of the pattern Multi-step form: a sign-up in three steps. Every step checks its own fields, the last
 * one shows all answers with a way to change them, and the server can still send people back to the first step.
 */
'use client';

import { useEffect, useRef, useState } from 'react';
import { Alert } from '@med-o/ui/alert';
import { Button, ButtonGroup } from '@med-o/ui/button';
import { Card } from '@med-o/ui/card';
import { FieldErrors, Form } from '@med-o/ui/form';
import { Stack } from '@med-o/ui/layout';
import { DescriptionItem, DescriptionList } from '@med-o/ui/list';
import { Step, Stepper } from '@med-o/ui/stepper';
import { TextField } from '@med-o/ui/text-field';
import { ToastRegion } from '@med-o/ui/toast';

const STEPS = ['Your details', 'Address', 'Check your answers'];
const CHECK = STEPS.length - 1;
const EMPTY = { name: '', email: '', street: '', postcode: '', city: '' };

type Values = typeof EMPTY;

/** Stands for your server. It already knows one address. */
async function createAccount(values: Values) {
  await new Promise((resolve) => setTimeout(resolve, 800));
  if (values.email === 'taken@example.com') {
    throw new FieldErrors({ email: 'This address already has an account. Use another one or sign in.' });
  }
}

export function SignUpSteps() {
  // The answers live above the steps, so nothing is lost when a step leaves the screen.
  const [values, setValues] = useState(EMPTY);
  const [step, setStep] = useState(0);
  const [isChanging, setIsChanging] = useState(false);
  const [serverErrors, setServerErrors] = useState<Record<string, string | string[]>>({});
  const [isDone, setIsDone] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const hasMoved = useRef(false);

  // After a step the focus goes to its heading, unless a field with an error takes it.
  useEffect(() => {
    if (hasMoved.current && !Object.keys(serverErrors).length) heading.current?.focus();
    hasMoved.current = false;
  }, [step, isDone, serverErrors]);

  const go = (next: number) => {
    hasMoved.current = true;
    setStep(next);
  };
  const next = () => {
    setServerErrors({});
    go(isChanging ? CHECK : step + 1);
    setIsChanging(false);
  };
  const change = (index: number) => {
    setIsChanging(true);
    go(index);
  };
  const field = (name: keyof Values) => ({
    name,
    value: values[name],
    onChange: (value: string) => setValues((all) => ({ ...all, [name]: value })),
  });

  const save = async () => {
    try {
      await createAccount(values);
      hasMoved.current = true;
      setIsDone(true);
    } catch (error) {
      if (!(error instanceof FieldErrors)) throw error;
      // Back to the step of the field, with the message at the field.
      setServerErrors(error.fields);
      change(0);
    }
  };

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
  const changeButton = (index: number, name: string) => (
    <Button variant="ghost" size="sm" aria-label={`Change ${name}`} onPress={() => change(index)}>
      Change
    </Button>
  );

  if (isDone) {
    return (
      <Stack gap="content" style={{ inlineSize: '100%', maxInlineSize: 'var(--medo-size-width-3xl)' }}>
        <h3 ref={heading} tabIndex={-1} className="medo-text-heading-md">
          Account created
        </h3>
        <Alert tone="success" title={`We sent a link to ${values.email}`}>
          Open it within 24 hours to activate your account.
        </Alert>
      </Stack>
    );
  }

  return (
    <Stack gap="group" style={{ inlineSize: '100%', maxInlineSize: 'var(--medo-size-width-3xl)' }}>
      <Stepper aria-label="Sign-up" current={step}>
        {STEPS.map((label, index) => (
          <Step key={label} onPress={() => go(index)}>
            {label}
          </Step>
        ))}
      </Stepper>
      <h3 ref={heading} tabIndex={-1} className="medo-text-heading-md">
        {STEPS[step]}
        <span className="medo-visually-hidden">{`, step ${step + 1} of ${STEPS.length}`}</span>
      </h3>

      {step === 0 && (
        <Form key="details" className="medo-stack medo-gap-fields" validationErrors={serverErrors} onSave={next}>
          <TextField label="Name" isRequired autoComplete="name" errorMessage="Enter your name." {...field('name')} />
          <TextField
            label="Email"
            type="email"
            isRequired
            autoComplete="email"
            description="We send the link to your account here."
            errorMessage="Enter an email address such as name@example.com."
            {...field('email')}
          />
          {buttons('Continue')}
        </Form>
      )}

      {step === 1 && (
        <Form key="address" className="medo-stack medo-gap-fields" onSave={next}>
          <TextField
            label="Street and number"
            isRequired
            autoComplete="street-address"
            errorMessage="Enter the street and the number."
            {...field('street')}
          />
          <TextField
            label="Postcode"
            isRequired
            autoComplete="postal-code"
            inputMode="numeric"
            pattern="[0-9]{5}"
            errorMessage="Enter a postcode with 5 digits, such as 12345."
            {...field('postcode')}
          />
          <TextField label="City" isRequired autoComplete="address-level2" errorMessage="Enter the city." {...field('city')} />
          {buttons('Continue')}
        </Form>
      )}

      {step === CHECK && (
        <Form key="check" className="medo-stack medo-gap-fields" onSave={save}>
          {({ isPending }) => (
            <>
              <Card title="Your details" headingLevel={4} density="compact" headerActions={changeButton(0, 'your details')}>
                <DescriptionList>
                  <DescriptionItem term="Name">{values.name}</DescriptionItem>
                  <DescriptionItem term="Email">{values.email}</DescriptionItem>
                </DescriptionList>
              </Card>
              <Card title="Address" headingLevel={4} density="compact" headerActions={changeButton(1, 'address')}>
                <DescriptionList>
                  <DescriptionItem term="Street">{values.street}</DescriptionItem>
                  <DescriptionItem term="City">{`${values.postcode} ${values.city}`}</DescriptionItem>
                </DescriptionList>
              </Card>
              {buttons(isPending ? 'Creating…' : 'Create account')}
            </>
          )}
        </Form>
      )}
      <ToastRegion />
    </Stack>
  );
}
