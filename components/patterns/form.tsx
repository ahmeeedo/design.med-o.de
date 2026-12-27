/** The live example of the pattern Form: a contact form that checks its fields, sends once and says what happens next. */
'use client';

import { useState } from 'react';
import { Alert } from '@med-o/ui/alert';
import { Button, ButtonGroup } from '@med-o/ui/button';
import { Checkbox } from '@med-o/ui/checkbox';
import { Form } from '@med-o/ui/form';
import { Grid } from '@med-o/ui/layout';
import { Link } from '@med-o/ui/link';
import { TextField } from '@med-o/ui/text-field';
import { ToastRegion } from '@med-o/ui/toast';

/** Stands for the request to your server. */
const sendMessage = () => new Promise<void>((resolve) => setTimeout(resolve, 800));

export function ContactForm() {
  const [isSent, setIsSent] = useState(false);

  return (
    <div style={{ inlineSize: '100%', maxInlineSize: 'var(--medo-size-width-3xl)' }}>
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
          onSave={async () => {
            await sendMessage();
            setIsSent(true);
          }}
        >
          {({ isPending }) => (
            <>
              <Grid minItemSize="var(--medo-size-width-xs)" gap="fields">
                <TextField label="First name" name="first-name" isRequired autoComplete="given-name" errorMessage="Enter your first name." />
                <TextField label="Last name" name="last-name" isRequired autoComplete="family-name" errorMessage="Enter your last name." />
              </Grid>
              <TextField
                label="Email"
                name="email"
                type="email"
                isRequired
                autoComplete="email"
                errorMessage="Enter an email address such as name@example.com."
              />
              <TextField label="Subject" name="subject" isRequired errorMessage="Say in a few words what it is about." />
              <TextField label="Message" name="message" multiline isRequired errorMessage="Write a message." />
              <Checkbox name="consent" value="yes" isRequired errorMessage="Agree to both, so we may answer you.">
                I have read the{' '}
                <Link href="#privacy" target="_blank">
                  privacy policy
                </Link>{' '}
                and agree to the{' '}
                <Link href="#terms" target="_blank">
                  terms of use
                </Link>
                .
              </Checkbox>
              <ButtonGroup context="content">
                <Button type="submit">{isPending ? 'Sending…' : 'Send message'}</Button>
              </ButtonGroup>
            </>
          )}
        </Form>
      )}
      <ToastRegion />
    </div>
  );
}
