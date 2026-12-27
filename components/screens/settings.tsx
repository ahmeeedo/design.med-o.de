/** The screen Settings: a profile that is saved with a button, switches that count at once, and the end of an account. */
'use client';

import { useState } from 'react';
import { DialogTrigger } from 'react-aria-components';
import { AlertDialog } from '@med-o/ui/alert-dialog';
import { Badge } from '@med-o/ui/badge';
import { Button, ButtonGroup } from '@med-o/ui/button';
import { Card } from '@med-o/ui/card';
import { Divider } from '@med-o/ui/divider';
import { Form } from '@med-o/ui/form';
import { Grid, Stack } from '@med-o/ui/layout';
import { Switch } from '@med-o/ui/switch';
import { TextField } from '@med-o/ui/text-field';
import { toast } from '@med-o/ui/toast';
import { AppFrame } from './app-frame';

/** Stands for the request to your server. */
const request = () => new Promise<void>((resolve) => setTimeout(resolve, 800));

function Profile() {
  const [saved, setSaved] = useState({ name: 'Anna Berger', email: 'anna@example.com' });
  const [draft, setDraft] = useState(saved);
  const isChanged = draft.name !== saved.name || draft.email !== saved.email;

  return (
    <Form
      onSave={async () => {
        await request();
        setSaved(draft);
        toast('Profile saved');
      }}
    >
      {({ isPending }) => (
        <Card
          title="Profile"
          headingLevel={2}
          subtitle="Your name and address on orders and invoices."
          headerActions={
            <span role="status">
              {isChanged && (
                <Badge tone="warning" dot>
                  Not saved
                </Badge>
              )}
            </span>
          }
          footer={
            <ButtonGroup context="footer">
              {isChanged && !isPending && (
                <Button variant="secondary" onPress={() => setDraft(saved)}>
                  Discard
                </Button>
              )}
              <Button type="submit">{isPending ? 'Saving…' : 'Save changes'}</Button>
            </ButtonGroup>
          }
        >
          <Grid minItemSize="var(--medo-size-width-md)" gap="fields">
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
          </Grid>
        </Card>
      )}
    </Form>
  );
}

const NOTIFICATIONS = [
  { name: 'Order updates', text: 'When an order ships and when it arrives.', isOn: true },
  { name: 'Invoice reminders', text: 'Three days before an invoice is due.', isOn: true },
  { name: 'Product news', text: 'Once a month at most.', isOn: false },
];

/** Every switch is saved by itself, and a Toast says so. When it fails, it goes back and the Toast offers Retry. */
function Notifications() {
  return (
    <Card title="Notifications" headingLevel={2} subtitle="A switch is saved as soon as you press it.">
      <Stack gap="content">
        {NOTIFICATIONS.map(({ name, text, isOn }, index) => (
          <Stack key={name} gap="content">
            {index > 0 && <Divider isDecorative />}
            <Switch
              labelPosition="start"
              defaultSelected={isOn}
              description={text}
              onChange={(isSelected) => void toast(`${name} turned ${isSelected ? 'on' : 'off'}`)}
            >
              {name}
            </Switch>
          </Stack>
        ))}
      </Stack>
    </Card>
  );
}

export function SettingsScreen() {
  return (
    <AppFrame title="Settings">
      <Stack gap="fields" style={{ maxInlineSize: 'var(--medo-size-width-6xl)' }}>
        <Profile />
        <Notifications />
        <Card
          title="Delete account"
          headingLevel={2}
          subtitle="Your profile and your addresses are deleted. We have to keep invoices for 10 years."
          footer={
            <ButtonGroup context="footer">
              <DialogTrigger>
                <Button variant="danger">Delete account</Button>
                <AlertDialog title="Delete your account?" actionLabel="Delete account" onAction={request}>
                  You will be signed out. This cannot be undone.
                </AlertDialog>
              </DialogTrigger>
            </ButtonGroup>
          }
        />
      </Stack>
    </AppFrame>
  );
}
