/**
 * The live example of the pattern Save changes: a profile that is saved with a button, a switch that is saved at once,
 * and the question before people leave with changes that are not saved.
 */
'use client';

import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { AlertDialog } from '@med-o/ui/alert-dialog';
import { Button, ButtonGroup } from '@med-o/ui/button';
import { Form } from '@med-o/ui/form';
import { Stack } from '@med-o/ui/layout';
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
    <Stack gap="group" align="start" style={{ inlineSize: '100%', maxInlineSize: 'var(--medo-size-width-2xl)' }}>
      {isOpen ? (
        <>
          <Button variant="text" startIcon={<ArrowLeft />} onPress={() => (isChanged ? setIsAsking(true) : leave())}>
            All settings
          </Button>
          <Form
            className="medo-stack medo-gap-fields"
            style={{ inlineSize: '100%' }}
            onSave={async () => {
              await saveProfile();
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
                <TextField label="Role" name="role" value={draft.role} onChange={(role) => setDraft({ ...draft, role })} />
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
                    {isChanged ? 'You have changes that are not saved.' : 'Everything is saved.'}
                  </p>
                </Stack>
              </>
            )}
          </Form>
          <Switch defaultSelected description="Changes at once, without a button.">
            Weekly summary by email
          </Switch>
        </>
      ) : (
        <Button variant="secondary" onPress={() => setIsOpen(true)}>
          Open profile
        </Button>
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
