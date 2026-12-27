/**
 * The live example of the pattern Give feedback: four things that can happen in an app, each answered in the place that
 * fits it: a Toast, a Toast that stays, an Alert at the top and a question.
 */
'use client';

import { useState } from 'react';
import { Alert } from '@med-o/ui/alert';
import { AlertDialog } from '@med-o/ui/alert-dialog';
import { Button } from '@med-o/ui/button';
import { Divider } from '@med-o/ui/divider';
import { Stack } from '@med-o/ui/layout';
import { ToastRegion, toast } from '@med-o/ui/toast';

export function FeedbackPlaces() {
  const [hasNotice, setHasNotice] = useState(false);
  const [isAsking, setIsAsking] = useState(false);

  const saved = () => toast('Name saved');
  const cases = [
    { title: 'Something worked', text: 'A short message that leaves by itself.', button: 'Save a name', onPress: saved },
    {
      title: 'Something failed',
      text: 'A message that stays and offers the next step.',
      button: 'Save while offline',
      onPress: () => toast('The name was not saved', { persistent: true, action: { label: 'Retry', onAction: saved } }),
    },
    {
      title: 'It is true for the whole page',
      text: 'A notice at the top, as long as it is true.',
      button: 'Let the trial end',
      onPress: () => setHasNotice(true),
    },
    { title: 'Something would be lost', text: 'A question before it happens.', button: 'Delete a project', onPress: () => setIsAsking(true) },
  ];

  return (
    <Stack gap="content" style={{ inlineSize: '100%', maxInlineSize: 'var(--medo-size-width-4xl)' }}>
      {hasNotice && (
        <Alert tone="warning" announce title="Your trial ends in 3 days" onDismiss={() => setHasNotice(false)}>
          Choose a plan to keep your projects.
        </Alert>
      )}
      {cases.map(({ title, text, button, onPress }, index) => (
        <Stack key={title} gap="content">
          {index > 0 && <Divider isDecorative />}
          <Stack direction="horizontal" align="center" justify="between" wrap>
            <div>
              <p className="medo-text-label-md">{title}</p>
              <p className="medo-text-body-sm medo-text-secondary">{text}</p>
            </div>
            <Button variant="secondary" size="sm" onPress={onPress}>
              {button}
            </Button>
          </Stack>
        </Stack>
      ))}
      <AlertDialog
        isOpen={isAsking}
        onOpenChange={setIsAsking}
        title="Delete Website relaunch?"
        actionLabel="Delete"
        onAction={() => void toast('Website relaunch deleted')}
      >
        All files in it are deleted too. This cannot be undone.
      </AlertDialog>
      <ToastRegion />
    </Stack>
  );
}
