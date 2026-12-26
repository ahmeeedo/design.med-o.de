/** The screen Settings: a profile that is saved with a button, switches that count at once, and the end of an account. */
'use client';

import { useState, type ReactNode } from 'react';
import { DialogTrigger } from 'react-aria-components';
import { AlertDialog } from '@med-o/ui/alert-dialog';
import { Button, ButtonGroup } from '@med-o/ui/button';
import { Form } from '@med-o/ui/form';
import { Stack } from '@med-o/ui/layout';
import { Switch } from '@med-o/ui/switch';
import { TextField } from '@med-o/ui/text-field';
import { toast } from '@med-o/ui/toast';
import { AppFrame } from './app-frame';

/** Stands for the request to your server. */
const request = () => new Promise<void>((resolve) => setTimeout(resolve, 800));

function Section({ id, title, description, children }: { id: string; title: string; description: string; children: ReactNode }) {
  return (
    <Stack as="section" aria-labelledby={id} style={{ maxInlineSize: 'var(--medo-size-width-3xl)' }}>
      <div>
        <h2 id={id} className="medo-text-heading-sm">
          {title}
        </h2>
        <p className="medo-text-body-sm medo-text-secondary">{description}</p>
      </div>
      {children}
    </Stack>
  );
}

function Profile() {
  const [saved, setSaved] = useState({ name: 'Anna Berger', email: 'anna@example.com' });
  const [draft, setDraft] = useState(saved);
  const isChanged = draft.name !== saved.name || draft.email !== saved.email;

  return (
    <Form
      className="medo-stack medo-gap-fields"
      onSave={async () => {
        await request();
        setSaved(draft);
        toast('Profile saved');
      }}
    >
      {({ isPending }) => (
        <>
          <TextField
            label="Name"
            name="name"
            isRequired
            autoComplete="name"
            errorMessage="Enter your name."
            value={draft.name}
            onChange={(name) => setDraft({ ...draft, name })}
          />
          <TextField
            label="Email"
            name="email"
            type="email"
            isRequired
            autoComplete="email"
            description="Invoices go to this address."
            errorMessage="Enter an email address such as name@example.com."
            value={draft.email}
            onChange={(email) => setDraft({ ...draft, email })}
          />
          <Stack gap="inline">
            <ButtonGroup context="content">
              <Button type="submit">{isPending ? 'Saving…' : 'Save changes'}</Button>
              {isChanged && !isPending && (
                <Button variant="secondary" onPress={() => setDraft(saved)}>
                  Discard
                </Button>
              )}
            </ButtonGroup>
            <p role="status" className="medo-text-body-sm medo-text-secondary">
              {isChanged && 'You have changes that are not saved.'}
            </p>
          </Stack>
        </>
      )}
    </Form>
  );
}

export function SettingsScreen() {
  return (
    <AppFrame title="Settings">
      <Stack gap="section">
        <Section id="profile" title="Profile" description="Your name and address on orders and invoices.">
          <Profile />
        </Section>
        <Section id="notifications" title="Notifications" description="Changes count at once.">
          <Stack gap="fields">
            <Switch labelPosition="start" defaultSelected description="When an order ships and when it arrives.">
              Order updates
            </Switch>
            <Switch labelPosition="start" defaultSelected description="Three days before an invoice is due.">
              Invoice reminders
            </Switch>
            <Switch labelPosition="start" description="Once a month at most.">
              Product news
            </Switch>
          </Stack>
        </Section>
        <Section id="account" title="Delete account" description="Your profile and your addresses are deleted. We have to keep invoices for 10 years.">
          <ButtonGroup context="content">
            <DialogTrigger>
              <Button variant="danger">Delete account</Button>
              <AlertDialog title="Delete your account?" actionLabel="Delete account" onAction={request}>
                You will be signed out. This cannot be undone.
              </AlertDialog>
            </DialogTrigger>
          </ButtonGroup>
        </Section>
      </Stack>
    </AppFrame>
  );
}
