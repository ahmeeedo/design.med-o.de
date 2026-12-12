/**
 * The Alert on its docs page: the Playground stage. An alert needs a title, a text and a width, and its actions are
 * elements, so the composition lives here on the client. The Playground passes the control values by name (`tone`,
 * `variant`, `actions`, `onDismiss`). Every tone has its own message, so the tone always matches what the alert says.
 */
'use client';

import { useState } from 'react';
import { Alert, type AlertTone } from '@med-o/ui/alert';
import { Button } from '@med-o/ui/button';

const MESSAGES: Record<AlertTone, { title: string; text: string; actions: [string, string] }> = {
  info: {
    title: 'New export format',
    text: 'You can now export reports as CSV.',
    actions: ['Open export settings', 'Learn more'],
  },
  success: {
    title: 'Import finished',
    text: '248 contacts were added to your workspace.',
    actions: ['View contacts', 'Import another file'],
  },
  warning: {
    title: 'Your trial ends in 3 days',
    text: 'Choose a plan to keep your projects.',
    actions: ['Choose a plan', 'Remind me later'],
  },
  danger: {
    title: 'Payment failed',
    text: 'Check your card details and try again.',
    actions: ['Update card', 'Contact support'],
  },
};

/** Inline alerts keep a readable width on the stage; a banner fills it, as it fills the page. */
const WIDTH = {
  inline: { flexBasis: 'var(--medo-size-width-3xl)' },
  banner: { flex: 'auto' },
} as const;

/** One message per tone, with none, one or two actions and, on request, the close button. */
export function AlertPlayground({
  tone = 'info',
  variant = 'inline',
  actions = 'none',
  onDismiss = 'none',
}: {
  tone?: AlertTone;
  variant?: 'inline' | 'banner';
  actions?: 'none' | 'one' | 'two';
  onDismiss?: 'none' | 'close button';
}) {
  // 'returned': the alert came back after the page had loaded, so it is announced.
  const [state, setState] = useState<'initial' | 'dismissed' | 'returned'>('initial');
  const message = MESSAGES[tone];
  const labels = actions === 'none' ? [] : message.actions.slice(0, actions === 'one' ? 1 : 2);

  if (state === 'dismissed') {
    return (
      <Button variant="secondary" size="sm" autoFocus onPress={() => setState('returned')}>
        Show alert again
      </Button>
    );
  }
  return (
    <Alert
      tone={tone}
      variant={variant}
      title={message.title}
      style={WIDTH[variant]}
      announce={state === 'returned'}
      actions={
        labels.length > 0 ? (
          <>
            {labels.map((label) => (
              <Button key={label} variant="text" size="sm">
                {label}
              </Button>
            ))}
          </>
        ) : undefined
      }
      onDismiss={onDismiss === 'close button' ? () => setState('dismissed') : undefined}
    >
      {message.text}
    </Alert>
  );
}
