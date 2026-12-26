/**
 * The examples of the Alert Dialog page's MDX. An alert dialog is an overlay, so every example is a button with a
 * label of its own that opens one; nothing opens on page load. The specimen draws the open window for the anatomy,
 * the measures and the do and don't pair, with the classes of the library.
 */
'use client';

import { CircleAlert } from 'lucide-react';
import { AlertDialog, type AlertDialogTone } from '@med-o/ui/alert-dialog';
import { Button, ButtonGroup } from '@med-o/ui/button';
import { DialogTrigger } from '@med-o/ui/dialog';

interface Decision {
  trigger: string;
  title: string;
  text: string;
  action: string;
  cancel?: string;
}

/** One decision per tone, with the texts the wording rules ask for. */
const DECISIONS: Record<AlertDialogTone, Decision> = {
  danger: {
    trigger: 'Delete file',
    title: 'Delete Q3-Report.pdf?',
    text: 'The file will be deleted for everyone in this workspace. This cannot be undone.',
    action: 'Delete',
  },
  warning: {
    trigger: 'Leave form',
    title: 'Discard changes?',
    text: 'Your changes to “Invite member” will be lost.',
    action: 'Discard',
    cancel: 'Keep editing',
  },
  info: {
    trigger: 'Show session timeout',
    title: 'Stay signed in?',
    text: 'You will be signed out in 2 minutes because you have been inactive.',
    action: 'Stay signed in',
    cancel: 'Sign out',
  },
};

/** An Alert Dialog in one tone: a question, the consequence, Cancel and the action. */
export function AlertDialogExample({ tone }: { tone: AlertDialogTone }) {
  const decision = DECISIONS[tone];
  return (
    <DialogTrigger>
      <Button variant="secondary">{decision.trigger}</Button>
      <AlertDialog tone={tone} title={decision.title} actionLabel={decision.action} cancelLabel={decision.cancel}>
        {decision.text}
      </AlertDialog>
    </DialogTrigger>
  );
}

/** The action fails: the dialog stays open and says why. */
export function AlertDialogFailed() {
  return (
    <DialogTrigger>
      <Button variant="secondary">Remove member</Button>
      <AlertDialog
        title="Remove Jonas Weber?"
        actionLabel="Remove"
        errorMessage="We couldn’t reach the server. Jonas is still a member."
        onAction={() => new Promise((_, reject) => setTimeout(reject, 800))}
      >
        He loses access to all projects in this workspace.
      </AlertDialog>
    </DialogTrigger>
  );
}

/** An open Alert Dialog as a picture: the component's HTML, without its trigger and its scrim. */
export function AlertDialogSpecimen({ title, text, action }: { title: string; text: string; action: string }) {
  return (
    <div style={{ inlineSize: 'var(--medo-size-width-2xl)', maxInlineSize: '100%' }} inert>
      <div className="medo-dialog medo-alert-dialog medo-alert-dialog--danger">
        <div className="medo-dialog__dialog">
          <div className="medo-alert-dialog__content">
            <span className="medo-alert-dialog__icon">
              <CircleAlert />
            </span>
            <div className="medo-alert-dialog__text">
              <p className="medo-alert-dialog__title">{title}</p>
              <div className="medo-alert-dialog__description">{text}</div>
            </div>
          </div>
          <ButtonGroup>
            <Button variant="secondary">Cancel</Button>
            <Button variant="danger">{action}</Button>
          </ButtonGroup>
        </div>
      </div>
    </div>
  );
}

/** Every part, for the anatomy and the measures. */
export function AlertDialogAnatomy() {
  return <AlertDialogSpecimen title="Delete Q3-Report.pdf?" text="The file will be deleted for everyone. This cannot be undone." action="Delete" />;
}
