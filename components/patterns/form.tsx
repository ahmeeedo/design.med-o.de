/**
 * The live example of the pattern Form: a contact form with a check at every field, a message of the server at its
 * field and a failed send. The switch above it is not part of the form: it lets people see what happens offline.
 */
'use client';

import { useState } from 'react';
import { Alert } from '@med-o/ui/alert';
import { Button, ButtonGroup } from '@med-o/ui/button';
import { FieldErrors, Form } from '@med-o/ui/form';
import { Stack } from '@med-o/ui/layout';
import { Option } from '@med-o/ui/list-box';
import { Select } from '@med-o/ui/select';
import { Switch } from '@med-o/ui/switch';
import { TextField } from '@med-o/ui/text-field';
import { ToastRegion } from '@med-o/ui/toast';

/** Stands for your server. It knows one address it does not accept, and it can be out of reach. */
async function sendMessage(data: FormData, isOffline: boolean) {
  await new Promise((resolve) => setTimeout(resolve, 800));
  if (isOffline) throw new Error('No connection');
  if (data.get('email') === 'anna@example.con') {
    throw new FieldErrors({ email: 'We cannot reach this address. Did you mean anna@example.com?' });
  }
}

export function ContactForm() {
  const [isOffline, setIsOffline] = useState(false);
  const [isSent, setIsSent] = useState(false);

  return (
    <Stack gap="group" style={{ inlineSize: '100%', maxInlineSize: 'var(--medo-size-width-2xl)' }}>
      <Switch isSelected={isOffline} onChange={setIsOffline}>
        Pretend to be offline
      </Switch>
      {isSent ? (
        <Alert
          tone="success"
          announce
          title="Message sent"
          actions={
            <Button variant="secondary" size="sm" onPress={() => setIsSent(false)}>
              Write another one
            </Button>
          }
        >
          We answer within two working days.
        </Alert>
      ) : (
        <Form
          className="medo-stack medo-gap-fields"
          onSave={async (data) => {
            await sendMessage(data, isOffline);
            setIsSent(true);
          }}
          saveErrorMessage="Your message was not sent. Check your connection."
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
                description="We only use it to answer you."
                errorMessage="Enter an email address such as name@example.com."
              />
              <Select label="Topic" name="topic" isRequired placeholder="Choose a topic" errorMessage="Choose a topic.">
                <Option id="order">An order</Option>
                <Option id="invoice">An invoice</Option>
                <Option id="other">Something else</Option>
              </Select>
              <TextField label="Message" name="message" multiline isRequired errorMessage="Write a message." />
              <ButtonGroup context="content">
                <Button type="submit">{isPending ? 'Sending…' : 'Send message'}</Button>
              </ButtonGroup>
            </>
          )}
        </Form>
      )}
      <ToastRegion />
    </Stack>
  );
}
