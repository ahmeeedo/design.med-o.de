/**
 * The examples of the Dialog page's MDX. A dialog is an overlay, so every example is a button with a specific label
 * that opens one; nothing opens on page load. The main action is an object with a handler, forms submit through it,
 * and the unsaved-changes example keeps state, so the compositions live here on the client. All examples belong to
 * one workspace with projects, members and files. Every trigger has its own label, because a name is unique on the
 * page. Forms keep the default shape below 640 px, fullscreen; short content sets `mobile="sheet"`. The Alert Dialog
 * comes from the same module and is shown here as a variant.
 */
'use client';

import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { CircleAlert, X } from 'lucide-react';
import { Button, ButtonGroup } from '@med-o/ui/button';
import { AlertDialog, type AlertDialogTone } from '@med-o/ui/alert-dialog';
import { Dialog, DialogTrigger } from '@med-o/ui/dialog';
import { IconButton } from '@med-o/ui/icon-button';
import { DescriptionItem, DescriptionList, List, ListItem } from '@med-o/ui/list';
import { TextField } from '@med-o/ui/text-field';

/** A promise that resolves after a moment, in place of a request to a server. */
const saved = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The submit handler of a form in a dialog: nothing is sent here, the dialog only closes. */
const closeOnSubmit = (close: () => void) => (event: FormEvent) => {
  event.preventDefault();
  close();
};

/** The typical case for the anatomy: title, description, two fields, Cancel and the main action. */
export function DialogCreate() {
  const formId = useId();
  return (
    <DialogTrigger>
      <Button>Create project</Button>
      <Dialog
        title="Create project"
        description="A project holds the files, tasks and members of one piece of work."
        primaryAction={{ label: 'Create', form: formId }}
      >
        {(close) => (
          <form id={formId} className="medo-stack medo-gap-fields" onSubmit={closeOnSubmit(close)}>
            <TextField label="Name" isRequired />
            <TextField label="Client" description="Shown on invoices for this project." />
          </form>
        )}
      </Dialog>
    </DialogTrigger>
  );
}

/** A form with one field in size sm. The main action submits it. */
export function DialogRename() {
  const formId = useId();
  return (
    <DialogTrigger>
      <Button variant="secondary">Rename project</Button>
      <Dialog size="sm" title="Rename project" primaryAction={{ label: 'Rename', form: formId }}>
        {(close) => (
          <form id={formId} onSubmit={closeOnSubmit(close)}>
            <TextField label="Name" defaultValue="Website relaunch" isRequired />
          </form>
        )}
      </Dialog>
    </DialogTrigger>
  );
}

/** A destructive main action, with the details the user checks before it. */
export function DialogDanger() {
  return (
    <DialogTrigger>
      <Button variant="secondary">Remove 3 members</Button>
      <Dialog
        size="sm"
        mobile="sheet"
        title="Remove 3 members"
        description="They lose access to all projects in this workspace."
        primaryAction={{ label: 'Remove members', variant: 'danger' }}
      >
        <List>
          <ListItem>Anna Schmidt</ListItem>
          <ListItem>Jonas Weber</ListItem>
          <ListItem>Maria Lopez</ListItem>
        </List>
      </Dialog>
    </DialogTrigger>
  );
}

/** Content to read: no main action, so no footer. The X, Esc and the scrim close it. */
export function DialogDetails() {
  return (
    <DialogTrigger>
      <Button variant="secondary">Show storage</Button>
      <Dialog size="sm" mobile="sheet" title="Storage" description="“Website relaunch” uses 1.2 GB of 5 GB.">
        <DescriptionList>
          <DescriptionItem term="Documents">640 MB</DescriptionItem>
          <DescriptionItem term="Images">410 MB</DescriptionItem>
          <DescriptionItem term="Other files">150 MB</DescriptionItem>
        </DescriptionList>
      </Dialog>
    </DialogTrigger>
  );
}

const TERMS = [
  'The workspace owner decides who gets access to projects. Members can invite others only with the Admin role.',
  'Files stay in the workspace until an admin deletes them. Deleted files can be restored for 30 days.',
  'Every member signs in with a personal account. Shared accounts are not allowed, so every change has a name.',
  'A project that was archived is read-only. An admin can restore it at any time with all its files and tasks.',
  'Invoices are created on the first day of a month for the members the workspace had in the month before.',
  'The storage of a workspace counts all files of all projects, also the files of archived projects.',
  'A workspace that goes over its storage keeps all files, but nobody can upload until space is free again.',
  'Members who leave the workspace keep nothing. Their files and tasks stay with the projects they belong to.',
  'Guests see only the projects they were invited to. They can comment, but they cannot change files.',
  'An export holds all files and tasks of a project. Only admins can start it, and it is ready within a day.',
  'The owner can hand the workspace over to another admin. The former owner then becomes an admin.',
  'These terms change with 30 days’ notice. Every admin gets the new version by email before it applies.',
];

/** More content than fits: only the body scrolls, header and footer stay with dividing lines. */
export function DialogTerms() {
  return (
    <DialogTrigger>
      <Button variant="secondary">Read terms of use</Button>
      <Dialog
        title="Terms of use"
        description="Version 3, valid from November 1, 2026"
        primaryAction={{ label: 'Accept terms' }}
      >
        <List type="number">
          {TERMS.map((term) => (
            <ListItem key={term}>{term}</ListItem>
          ))}
        </List>
      </Dialog>
    </DialogTrigger>
  );
}

/** Unsaved input: typing sets `isDirty`, so closing asks “Discard changes?” first. Closing resets it. */
export function DialogUnsaved() {
  const formId = useId();
  const [dirty, setDirty] = useState(false);
  return (
    <DialogTrigger onOpenChange={(open) => !open && setDirty(false)}>
      <Button variant="secondary">Add client</Button>
      <Dialog
        title="Add client"
        description="Type something, then close the dialog."
        isDirty={dirty}
        primaryAction={{ label: 'Add client', form: formId }}
      >
        {(close) => (
          <form id={formId} className="medo-stack medo-gap-fields" onSubmit={closeOnSubmit(close)}>
            <TextField label="Company" isRequired onChange={(value) => setDirty(value !== '')} />
          </form>
        )}
      </Dialog>
    </DialogTrigger>
  );
}

/** The action returns a promise: the button is pending until it resolves, then the dialog closes. */
export function DialogPending() {
  return (
    <DialogTrigger>
      <Button variant="secondary">Archive project</Button>
      <Dialog
        size="sm"
        mobile="sheet"
        title="Archive project"
        description="Archived projects are read-only. You can restore them at any time."
        primaryAction={{ label: 'Archive', onAction: () => saved(1500) }}
      />
    </DialogTrigger>
  );
}

/** A blocking action: while it runs, the dialog cannot be closed. */
export function DialogBlocking() {
  return (
    <DialogTrigger>
      <Button variant="secondary">Delete 240 records</Button>
      <Dialog
        size="sm"
        mobile="sheet"
        title="Delete 240 records"
        description="The records are removed for everyone. This takes a moment."
        primaryAction={{ label: 'Delete', variant: 'danger', blocking: true, onAction: () => saved(2000) }}
      />
    </DialogTrigger>
  );
}

/** The shape of a form below 640 px, forced at every width: Cancel, title and main action in a bar on top. */
export function DialogFullscreen() {
  const formId = useId();
  return (
    <DialogTrigger>
      <Button variant="secondary">Add task</Button>
      <Dialog
        overlay="fullscreen"
        title="Add task"
        description="The task is added to “Website relaunch”."
        primaryAction={{ label: 'Add', form: formId }}
      >
        {(close) => (
          <form id={formId} className="medo-stack medo-gap-fields" onSubmit={closeOnSubmit(close)}>
            <TextField label="Title" isRequired />
            <TextField label="Notes" multiline />
          </form>
        )}
      </Dialog>
    </DialogTrigger>
  );
}

/** The shape of short content below 640 px with `mobile="sheet"`, forced at every width. */
export function DialogSheet() {
  return (
    <DialogTrigger>
      <Button variant="secondary">Share project</Button>
      <Dialog
        overlay="sheet"
        title="Share project"
        description="Everyone with the link can view the project."
        primaryAction={{ label: 'Copy link' }}
      />
    </DialogTrigger>
  );
}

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

/** A window as it looks when it is open, without its trigger and its scrim: the component's HTML with live buttons. */
export function DialogSpecimen({ title, action, children }: { title: string; action: string; children?: ReactNode }) {
  return (
    <div style={{ inlineSize: 'var(--medo-size-width-2xl)', maxInlineSize: '100%' }} inert>
      <div className="medo-dialog medo-dialog--sm">
        <div className="medo-dialog__dialog">
          <div className="medo-dialog__header">
            <div className="medo-dialog__heading">
              <p className="medo-dialog__title">{title}</p>
              {children && <p className="medo-dialog__description">They get an email with a link.</p>}
            </div>
            <IconButton variant="ghost" size="sm" icon={<X />} aria-label="Close" tooltip={false} />
          </div>
          <div className="medo-dialog__body">{children ?? <p>They get an email with a link.</p>}</div>
          <div className="medo-dialog__footer">
            <ButtonGroup>
              <Button variant="secondary">Cancel</Button>
              <Button>{action}</Button>
            </ButtonGroup>
          </div>
        </div>
      </div>
    </div>
  );
}

/** The dialog with every part, for the anatomy and the measures. */
export function DialogAnatomy() {
  return (
    <DialogSpecimen title="Invite member" action="Send invite">
      <TextField label="Email" defaultValue="anna@example.com" />
    </DialogSpecimen>
  );
}

/** An open Alert Dialog as a picture. */
export function AlertDialogAnatomy() {
  return (
    <div style={{ inlineSize: 'var(--medo-size-width-2xl)', maxInlineSize: '100%' }} inert>
      <div className="medo-dialog medo-alert-dialog medo-alert-dialog--danger">
        <div className="medo-dialog__dialog">
          <div className="medo-alert-dialog__content">
            <span className="medo-alert-dialog__icon">
              <CircleAlert />
            </span>
            <div className="medo-alert-dialog__text">
              <p className="medo-alert-dialog__title">Delete Q3-Report.pdf?</p>
              <div className="medo-alert-dialog__description">The file will be deleted for everyone. This cannot be undone.</div>
            </div>
          </div>
          <ButtonGroup>
            <Button variant="secondary">Cancel</Button>
            <Button variant="danger">Delete</Button>
          </ButtonGroup>
        </div>
      </div>
    </div>
  );
}
