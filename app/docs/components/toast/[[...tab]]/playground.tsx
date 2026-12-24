/**
 * The Toast on its docs page: the Playground stage and the examples of the MDX. A toast is a function, not a
 * component, so each of them is a button that shows one. The Playground passes the control values by name (`action`,
 * `persistent`). The site has no toast region at its root, so every example brings one: the library keeps a single
 * region active, however many are on the page.
 */
'use client';

import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { Button } from '@med-o/ui/button';
import { ToastRegion, toast, type ToastOptions } from '@med-o/ui/toast';

type ActionLabel = 'Undo' | 'View' | 'Retry';

/** The toasts this page has shown and that are still open. */
const open = new Set<string>();

/** Shows a toast and remembers it until it closes. An action only closes the toast here: nothing was deleted. */
function show(message: string, action: ActionLabel | undefined, persistent: boolean) {
  const options: ToastOptions = {
    action: action && { label: action, onAction: () => undefined },
    persistent,
    onClose: () => open.delete(key),
  };
  const key = toast(message, options);
  open.add(key);
  return key;
}

/** The region for this page. Leaving the page closes its toasts, so an error does not come back on the next visit. */
function PageToastRegion() {
  useEffect(
    () => () => {
      if (open.size === 0) return;
      open.clear();
      toast.clear();
    },
    [],
  );
  return <ToastRegion />;
}

/** One message, with the action and the timing from the controls. */
export function ToastPlayground({ action = 'Undo', persistent = false }: { action?: 'none' | ActionLabel; persistent?: boolean }) {
  const shown = useRef<string | undefined>(undefined);

  // The library does not show the same message twice, so a toast from the previous settings closes when they change.
  useEffect(() => {
    if (shown.current && open.has(shown.current)) toast.close(shown.current);
    shown.current = undefined;
  }, [action, persistent]);

  return (
    <>
      <Button
        onPress={() => {
          shown.current = show('Q3-Report.pdf deleted', action === 'none' ? undefined : action, persistent);
        }}
      >
        Show toast
      </Button>
      <PageToastRegion />
    </>
  );
}

/** A button that shows one toast. `label` is the button, the rest is the toast. */
export function ToastExample({
  label,
  message,
  action,
  persistent = false,
}: {
  label: string;
  message: string;
  action?: ActionLabel;
  persistent?: boolean;
}) {
  return (
    <>
      <Button variant="secondary" onPress={() => show(message, action, persistent)}>
        {label}
      </Button>
      <PageToastRegion />
    </>
  );
}

/** A toast as it looks when it is open: the component's HTML, as a picture without a region. */
export function ToastSpecimen({ message, action }: { message: string; action?: string }) {
  return (
    <div style={{ inlineSize: 'var(--medo-size-width-2xl)', maxInlineSize: '100%' }} inert>
      <div className="medo-toast" style={{ minInlineSize: 0 }}>
        <div className="medo-toast__content">
          <span className="medo-toast__message">{message}</span>
        </div>
        {action && <span className="medo-toast__button medo-toast__action">{action}</span>}
        <span className="medo-toast__button medo-toast__close">
          <X aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}
