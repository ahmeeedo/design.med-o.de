/**
 * The Dialog on its docs page: the Playground stage. A dialog needs a trigger, a title and content, and its main
 * action is an object, so the composition lives here on the client. The Playground passes the control values by name
 * (`size`, `overlay`, `primaryAction`, `showClose`, `isDirty`); `primaryAction` arrives as the name of its option and
 * chooses one of three tasks of the same project, each with a trigger, a title and content that fit the action.
 */
'use client';

import { useId } from 'react';
import { Button } from '@med-o/ui/button';
import { Dialog, DialogTrigger, type DialogProps } from '@med-o/ui/dialog';
import { DescriptionItem, DescriptionList, List, ListItem } from '@med-o/ui/list';
import { Option } from '@med-o/ui/list-box';
import { Select } from '@med-o/ui/select';
import { TextField } from '@med-o/ui/text-field';

type Controls = Pick<DialogProps, 'size' | 'overlay' | 'showClose' | 'isDirty'> & {
  primaryAction?: 'none' | 'Send invite' | 'Delete project';
};

const ROLES = [
  { id: 'viewer', name: 'Viewer' },
  { id: 'editor', name: 'Editor' },
  { id: 'admin', name: 'Admin' },
];

/** A form with its main action, a destructive action with details to check, or details without a footer. */
export function DialogPlayground({ primaryAction = 'Send invite', ...controls }: Controls) {
  const formId = useId();

  if (primaryAction === 'Delete project') {
    return (
      <DialogTrigger>
        <Button>Delete project</Button>
        <Dialog
          {...controls}
          mobile="sheet"
          title="Delete project"
          description="“Website relaunch” is removed for everyone in this workspace. This cannot be undone."
          primaryAction={{ label: 'Delete project', variant: 'danger' }}
        >
          <List>
            <ListItem>48 files</ListItem>
            <ListItem>6 members lose access</ListItem>
            <ListItem>3 open invoices</ListItem>
          </List>
        </Dialog>
      </DialogTrigger>
    );
  }

  if (primaryAction === 'none') {
    return (
      <DialogTrigger>
        <Button>Show project details</Button>
        <Dialog {...controls} mobile="sheet" title="Project details" description="Website relaunch">
          <DescriptionList>
            <DescriptionItem term="Owner">Anna Schmidt</DescriptionItem>
            <DescriptionItem term="Created">March 3, 2026</DescriptionItem>
            <DescriptionItem term="Members">6</DescriptionItem>
            <DescriptionItem term="Storage">1.2 GB of 5 GB</DescriptionItem>
          </DescriptionList>
        </Dialog>
      </DialogTrigger>
    );
  }

  return (
    <DialogTrigger>
      <Button>Invite member</Button>
      <Dialog
        {...controls}
        title="Invite member"
        description="New members get access to all projects in this workspace."
        primaryAction={{ label: 'Send invite', form: formId }}
      >
        {(close) => (
          <form
            id={formId}
            className="medo-stack medo-gap-fields"
            onSubmit={(event) => {
              event.preventDefault();
              close();
            }}
          >
            <TextField
              label="Email"
              type="email"
              isRequired
              placeholder="name@company.com"
              description="We send an invite link to this address."
            />
            <Select label="Role" items={ROLES} defaultValue="viewer">
              {(item) => <Option id={item.id}>{item.name}</Option>}
            </Select>
          </form>
        )}
      </Dialog>
    </DialogTrigger>
  );
}
