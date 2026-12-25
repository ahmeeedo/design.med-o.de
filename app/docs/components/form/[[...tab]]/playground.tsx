/**
 * The Form on its docs page: the Playground stage. A form needs fields, a submit button that follows the pending state
 * and a save that can fail, so the composition lives here on the client. The manifest has no controls for Form; the
 * stage is a sign-up form against a small fake server, and the reader tries the states by typing.
 */
'use client';

import { useState } from 'react';
import { Alert } from '@med-o/ui/alert';
import { Button } from '@med-o/ui/button';
import { FieldErrors, Form } from '@med-o/ui/form';
import { TextField } from '@med-o/ui/text-field';
import { ExampleToasts } from '../../../../../components/example-toasts';

/**
 * A fake server: “taken@example.com” is registered, invite code “OLD” has expired (an error of the whole form), the
 * name “Offline” loses the connection. Everything else works after 600 ms.
 */
async function signUp(data: FormData) {
  await new Promise((resolve) => setTimeout(resolve, 600));
  if (data.get('name') === 'Offline') throw new Error('Network');
  if (data.get('code') === 'OLD') throw new FieldErrors({}, 'This invite has expired. Ask the person who invited you for a new one.');
  if (data.get('email') === 'taken@example.com') throw new FieldErrors({ email: 'This email address is already registered. Sign in instead.' });
}

/** Sign up with name, email and an optional invite code; a success Alert takes the place of the form. */
export function FormPlayground() {
  const [done, setDone] = useState(false);
  const [round, setRound] = useState(0);

  if (done) {
    return (
      <div style={{ flex: '0 1 var(--medo-size-width-2xl)', minInlineSize: 0 }}>
        <Alert
          tone="success"
          title="Account created"
          announce
          actions={
            <Button
              variant="text"
              size="sm"
              onPress={() => {
                setDone(false);
                setRound((r) => r + 1);
              }}
            >
              Create another account
            </Button>
          }
        >
          We sent a confirmation link to your email address.
        </Alert>
      </div>
    );
  }

  return (
    <Form
      key={round}
      className="medo-stack medo-gap-fields"
      style={{ flex: '0 1 var(--medo-size-width-2xl)', minInlineSize: 0 }}
      onSave={async (data) => {
        await signUp(data);
        setDone(true);
      }}
    >
      {({ isPending }) => (
        <>
          <TextField label="Name" name="name" isRequired autoComplete="name" errorMessage="Enter your name." />
          <TextField
            label="Email"
            name="email"
            type="email"
            isRequired
            autoComplete="email"
            errorMessage="Enter a valid email address, e.g. name@example.com."
          />
          <TextField label="Invite code" name="code" description="From your invitation email." />
          <div>
            <Button type="submit" isPending={isPending}>
              {isPending ? 'Creating account…' : 'Create account'}
            </Button>
          </div>
          <ExampleToasts />
        </>
      )}
    </Form>
  );
}
