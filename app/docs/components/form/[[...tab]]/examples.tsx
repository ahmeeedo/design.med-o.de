/**
 * The Form on its docs page: the examples of the MDX. Every example saves against a small fake server, so it needs
 * handlers and the pending state of its submit button – client code. Each one shows one state after a press on its
 * button; none of them shows an error on page load, because the Form moves the focus to an error. Every field and
 * button has its own name, so no two controls on the page are called the same.
 */
'use client';

import { useState, type ReactNode } from 'react';
import { Button } from '@med-o/ui/button';
import { FieldErrors, Form } from '@med-o/ui/form';
import { TextField } from '@med-o/ui/text-field';
import { ExampleToasts } from '../../../../../components/example-toasts';

/** As wide as a single-column form, and narrower when the example frame is. */
const WIDTH = { flex: '0 1 var(--medo-size-width-2xl)', minInlineSize: 0 } as const;
/** The width of the pictures: 320 px, and narrower on a phone. */
const SPEC = { inlineSize: 'var(--medo-size-width-xl)', maxInlineSize: '100%' } as const;
/** Fills the 320 px frame of a variant row. */
const FILL = { flex: 'auto', minInlineSize: 0 } as const;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * A form with one submit button and a status line below it. The submit label changes while saving; the status line
 * says what was saved, so a working save is visible and announced too.
 */
function ExampleForm({
  save,
  submit,
  pending,
  saved,
  fill,
  children,
}: {
  save: (data: FormData) => Promise<void>;
  submit: string;
  pending: string;
  saved: string;
  fill?: boolean;
  children: ReactNode;
}) {
  const [status, setStatus] = useState('');
  return (
    <div className="medo-stack medo-gap-content" style={fill ? FILL : WIDTH}>
      <Form
        className="medo-stack medo-gap-fields"
        onSave={async (data) => {
          setStatus('');
          await save(data);
          setStatus(saved);
        }}
      >
        {({ isPending }) => (
          <>
            {children}
            <div>
              <Button type="submit" isPending={isPending}>
                {isPending ? pending : submit}
              </Button>
            </div>
          </>
        )}
      </Form>
      <p role="status" className="medo-text-body-sm medo-text-secondary">
        {status}
      </p>
    </div>
  );
}

/** A picture of the whole form after a failed save, for the anatomy: the Alert, one field with an error, the button. */
export function FormAnatomy() {
  return (
    <div style={SPEC}>
      <Form className="medo-stack medo-gap-fields" formError="This offer has expired. Ask for a new one.">
        <TextField label="Billing email" isRequired isInvalid defaultValue="anna@" errorMessage="Enter the full email address." />
        <TextField label="Order number" description="Printed on every invoice." />
        <div>
          <Button type="submit">Save billing details</Button>
        </div>
      </Form>
    </div>
  );
}

/** A picture of a short form, for the distances. */
export function FormSpec() {
  return (
    <div style={SPEC}>
      <Form className="medo-stack medo-gap-fields">
        <TextField label="First name" defaultValue="Anna" />
        <TextField label="Last name" defaultValue="Berger" />
        <div>
          <Button type="submit">Save name</Button>
        </div>
      </Form>
    </div>
  );
}

/** A required field left empty: the browser check shows the message at the field and focuses it. */
export function FormFieldErrors() {
  return (
    <ExampleForm save={() => wait(600)} submit="Send invite" pending="Sending…" saved="Invite sent." fill>
      <TextField label="Work email" name="work-email" type="email" isRequired autoComplete="off" errorMessage="Enter the email address of the new member." />
    </ExampleForm>
  );
}

/** The server knows the address: its message appears at the field. */
export function FormServerError() {
  return (
    <ExampleForm
      save={async (data) => {
        await wait(600);
        if (data.get('member-email') === 'jonas.weber@example.com') {
          throw new FieldErrors({ 'member-email': 'Jonas Weber is already on this team. Change his role in Members instead.' });
        }
      }}
      submit="Add member"
      pending="Adding…"
      saved="Member added."
      fill
    >
      <TextField label="Member email" name="member-email" type="email" isRequired autoComplete="off" defaultValue="jonas.weber@example.com" />
    </ExampleForm>
  );
}

/** A problem of the whole form: the invitation has expired, no field is wrong. */
export function FormWholeError() {
  return (
    <ExampleForm
      save={async () => {
        await wait(600);
        throw new FieldErrors({}, 'This invitation has expired. Ask Anna Müller for a new one.');
      }}
      submit="Join team"
      pending="Joining…"
      saved="You joined the team."
      fill
    >
      <TextField label="Invitation code" name="invitation-code" isRequired autoComplete="off" defaultValue="TEAM-4821" />
    </ExampleForm>
  );
}

/** Saving fails for another reason (the connection): the built-in message as a Toast, the input stays. */
export function FormSaveFailed() {
  return (
    <>
      <ExampleForm
        save={async () => {
          await wait(600);
          throw new Error('Network');
        }}
        submit="Rename team"
        pending="Renaming…"
        saved="Team renamed."
        fill
      >
        <TextField label="Team name" name="team-name" isRequired autoComplete="off" defaultValue="Billing" />
      </ExampleForm>
      <ExampleToasts />
    </>
  );
}

/** A slow save: the submit button is pending and says what happens. */
export function FormPending() {
  return (
    <ExampleForm save={() => wait(2000)} submit="Save profile" pending="Saving…" saved="Profile saved." fill>
      <TextField label="Display name" name="display-name" isRequired autoComplete="name" defaultValue="Anna Müller" />
    </ExampleForm>
  );
}

/** A server message that names the way out. */
export function FormMessageClear() {
  return (
    <div style={FILL}>
      <TextField
        label="Email address"
        isInvalid
        defaultValue="anna.mueller@example.com"
        errorMessage="This email address is already registered. Sign in instead."
      />
    </div>
  );
}

/** A server message that only names the error. */
export function FormMessageVague() {
  return (
    <div style={FILL}>
      <TextField label="Account email" isInvalid defaultValue="anna.mueller@example.com" errorMessage="Error 409: duplicate entry." />
    </div>
  );
}
