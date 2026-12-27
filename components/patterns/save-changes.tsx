/**
 * The live example of the pattern Save changes: a card that is saved with a button, a card whose switches are saved at
 * once, and the question before people leave with changes that are not saved.
 */
'use client';

import { useState } from 'react';
import { ArrowLeft, User } from 'lucide-react';
import { AlertDialog } from '@med-o/ui/alert-dialog';
import { Badge } from '@med-o/ui/badge';
import { Button, ButtonGroup } from '@med-o/ui/button';
import { Card } from '@med-o/ui/card';
import { Form } from '@med-o/ui/form';
import { Grid, Stack } from '@med-o/ui/layout';
import { ListRow, ListRowIcon, ListView } from '@med-o/ui/list-view';
import { Switch } from '@med-o/ui/switch';
import { TextField } from '@med-o/ui/text-field';
import { ToastRegion, toast } from '@med-o/ui/toast';

/** Stands for the request to your server. */
const saveProfile = () => new Promise<void>((resolve) => setTimeout(resolve, 800));

export function ProfileSettings() {
  const [saved, setSaved] = useState({ name: 'Anna Berger', role: 'Product designer' });
  const [draft, setDraft] = useState(saved);
  const [isOpen, setIsOpen] = useState(true);
  const [isAsking, setIsAsking] = useState(false);
  const isChanged = draft.name !== saved.name || draft.role !== saved.role;

  const leave = () => {
    setDraft(saved);
    setIsOpen(false);
  };

  return (
    <Stack gap="content" style={{ inlineSize: '100%', maxInlineSize: 'var(--medo-size-width-4xl)' }}>
      {isOpen ? (
        <>
          <div>
            <Button variant="text" size="sm" startIcon={<ArrowLeft />} onPress={() => (isChanged ? setIsAsking(true) : leave())}>
              All settings
            </Button>
          </div>
          <Form
            onSave={async () => {
              await saveProfile();
              setSaved(draft);
              toast('Profile saved');
            }}
          >
            {({ isPending }) => (
              <Card
                title="Profile"
                subtitle="This is how other people see you."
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
                  <TextField label="Role" name="role" value={draft.role} onChange={(role) => setDraft({ ...draft, role })} />
                </Grid>
              </Card>
            )}
          </Form>
          <Card title="Notifications" subtitle="A switch is saved as soon as you press it.">
            <Switch
              labelPosition="start"
              defaultSelected
              description="Every Monday morning by email."
              onChange={(isOn) => void toast(isOn ? 'Weekly summary turned on' : 'Weekly summary turned off')}
            >
              Weekly summary
            </Switch>
          </Card>
        </>
      ) : (
        <ListView aria-label="Settings" variant="card" onAction={() => setIsOpen(true)}>
          <ListRow
            id="profile"
            title="Profile"
            description={`${saved.name}, ${saved.role}`}
            chevron
            leading={
              <ListRowIcon>
                <User />
              </ListRowIcon>
            }
          />
        </ListView>
      )}
      <AlertDialog
        tone="warning"
        isOpen={isAsking}
        onOpenChange={setIsAsking}
        title="Leave without saving?"
        actionLabel="Leave"
        cancelLabel="Keep editing"
        onAction={leave}
      >
        The changes to your profile will be lost.
      </AlertDialog>
      <ToastRegion />
    </Stack>
  );
}
