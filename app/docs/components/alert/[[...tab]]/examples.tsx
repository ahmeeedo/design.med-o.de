/**
 * The Alert on its docs page: the examples of the MDX. An alert fills its container, so every example gets a width
 * here, and the actions and the close button need elements, handlers and state – client code. Every action and close
 * button has its own name, so no two controls on the page are called the same.
 */
'use client';

import { useState, type ReactNode } from 'react';
import { Alert, type AlertTone } from '@med-o/ui/alert';
import { Button } from '@med-o/ui/button';

/** As wide as a column of text, and narrower when the example frame is. */
const WIDTH = { flexBasis: 'var(--medo-size-width-3xl)' } as const;
/** A banner fills its frame, as it fills the page. */
const FILL = { flex: 'auto' } as const;

/**
 * Shown, dismissed, or back again. An alert that comes back appears after the page has loaded, so it is announced;
 * the button that brings it back takes the focus the close button had.
 */
function useDismiss() {
  const [state, setState] = useState<'initial' | 'dismissed' | 'returned'>('initial');
  return {
    open: state !== 'dismissed',
    announce: state === 'returned',
    dismiss: () => setState('dismissed'),
    show: () => setState('returned'),
  };
}

/** Title and description in one tone. */
export function AlertMessage({ tone, title, children }: { tone?: AlertTone; title: string; children?: ReactNode }) {
  return (
    <Alert tone={tone} title={title} style={WIDTH}>
      {children}
    </Alert>
  );
}

/** Every part at once: icon, title, description, two actions and the close button. */
export function AlertAnatomy() {
  const { open, announce, dismiss, show } = useDismiss();
  if (!open) {
    return (
      <Button variant="secondary" size="sm" autoFocus onPress={show}>
        Show storage warning again
      </Button>
    );
  }
  return (
    <Alert
      tone="warning"
      title="Storage is almost full"
      style={WIDTH}
      actions={
        <>
          <Button variant="text" size="sm">
            Upgrade storage
          </Button>
          <Button variant="text" size="sm">
            Manage files
          </Button>
        </>
      }
      dismissLabel="Dismiss storage warning"
      announce={announce}
      onDismiss={dismiss}
    >
      You use 9.2 GB of 10 GB. Delete files or upgrade to keep uploading.
    </Alert>
  );
}

/** Two text buttons below the description, the main one first. */
export function AlertActions() {
  return (
    <Alert
      tone="warning"
      title="Invoice 2041 is overdue"
      style={WIDTH}
      actions={
        <>
          <Button variant="text" size="sm">
            Pay invoice
          </Button>
          <Button variant="text" size="sm">
            View details
          </Button>
        </>
      }
    >
      Pay it by June 30 to avoid a late fee.
    </Alert>
  );
}

/** An alert that is safe to hide. A button brings it back, so the example can be tried again. */
export function AlertDismissible() {
  const { open, announce, dismiss, show } = useDismiss();
  if (!open) {
    return (
      <Button variant="secondary" size="sm" autoFocus onPress={show}>
        Show notice again
      </Button>
    );
  }
  return (
    <Alert tone="info" title="Dark theme is here" style={WIDTH} dismissLabel="Dismiss theme notice" announce={announce} onDismiss={dismiss}>
      Switch it on in your settings.
    </Alert>
  );
}

/** The banner: title and action on one line where there is room. */
export function AlertBanner() {
  return (
    <Alert
      variant="banner"
      tone="warning"
      title="Maintenance on Sunday, 2–4 am."
      style={FILL}
      actions={
        <Button variant="text" size="sm">
          View schedule
        </Button>
      }
    />
  );
}
