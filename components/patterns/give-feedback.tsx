/**
 * The live example of the pattern Give feedback: five things that can happen in an app, each answered in the place that
 * fits it: a Toast, a Toast that stays, an Alert in the page, a message at the field and a question.
 */
'use client';

import { useState } from 'react';
import { Alert } from '@med-o/ui/alert';
import { AlertDialog } from '@med-o/ui/alert-dialog';
import { Button } from '@med-o/ui/button';
import { Stack } from '@med-o/ui/layout';
import { TextField } from '@med-o/ui/text-field';
import { ToastRegion, toast } from '@med-o/ui/toast';

export function FeedbackPlaces() {
  const [hasNotice, setHasNotice] = useState(false);
  const [isInvalid, setIsInvalid] = useState(false);
  const [isAsking, setIsAsking] = useState(false);

  const saveOffline = () =>
    toast('The name was not saved', { persistent: true, action: { label: 'Retry', onAction: () => toast('Name saved') } });

  return (
    <Stack gap="group" style={{ inlineSize: '100%', maxInlineSize: 'var(--medo-size-width-4xl)' }}>
      <Stack direction="horizontal" wrap>
        <Button variant="secondary" onPress={() => toast('Name saved')}>
          Save a name
        </Button>
        <Button variant="secondary" onPress={saveOffline}>
          Save while offline
        </Button>
        <Button variant="secondary" onPress={() => setIsInvalid(true)}>
          Send a wrong address
        </Button>
        <Button variant="secondary" onPress={() => setHasNotice(true)}>
          Let the trial run out
        </Button>
        <Button variant="secondary" onPress={() => setIsAsking(true)}>
          Delete the project
        </Button>
      </Stack>
      {hasNotice && (
        <Alert tone="warning" announce title="Your trial ends in 3 days" onDismiss={() => setHasNotice(false)}>
          Choose a plan to keep your projects.
        </Alert>
      )}
      <TextField
        label="Email"
        type="email"
        defaultValue="anna@example"
        isInvalid={isInvalid}
        onChange={() => setIsInvalid(false)}
        errorMessage="The end is missing, such as .com."
      />
      <AlertDialog isOpen={isAsking} onOpenChange={setIsAsking} title="Delete Website relaunch?" actionLabel="Delete" onAction={() => void toast('Website relaunch deleted')}>
        All files in it are deleted too. This cannot be undone.
      </AlertDialog>
      <ToastRegion />
    </Stack>
  );
}
