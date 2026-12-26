/**
 * The live example of the pattern Loading, empty and error: one list in its four states. The switch above it replaces
 * the answer of a server; “Try again” runs through the real order, from the error over the loading rows to the list.
 */
'use client';

import { useEffect, useState } from 'react';
import { Avatar } from '@med-o/ui/avatar';
import { EmptyState } from '@med-o/ui/empty-state';
import { Stack } from '@med-o/ui/layout';
import { ListRow, ListView } from '@med-o/ui/list-view';
import { ToggleButton, ToggleButtonGroup } from '@med-o/ui/toggle-button';

type ListState = 'loading' | 'empty' | 'error' | 'ready';

const MEMBERS = [
  { id: 'anna', name: 'Anna Berger', role: 'Owner' },
  { id: 'jonas', name: 'Jonas Weber', role: 'Can edit' },
  { id: 'mira', name: 'Mira Tan', role: 'Can view' },
];

export function MemberList() {
  const [state, setState] = useState<ListState>('ready');
  const [isRetrying, setIsRetrying] = useState(false);

  // Stands for the request to your server.
  useEffect(() => {
    if (!isRetrying) return;
    const timer = setTimeout(() => {
      setIsRetrying(false);
      setState('ready');
    }, 1200);
    return () => clearTimeout(timer);
  }, [isRetrying]);

  const choose = (next: ListState) => {
    setIsRetrying(false);
    setState(next);
  };
  const retry = () => {
    setState('loading');
    setIsRetrying(true);
  };

  return (
    <Stack gap="group" style={{ inlineSize: '100%', maxInlineSize: 'var(--medo-size-width-4xl)' }}>
      <ToggleButtonGroup
        aria-label="State of the list"
        fullWidth
        disallowEmptySelection
        selectedKeys={[state]}
        onSelectionChange={(keys) => choose([...keys][0] as ListState)}
      >
        <ToggleButton id="ready">Ready</ToggleButton>
        <ToggleButton id="loading">Loading</ToggleButton>
        <ToggleButton id="empty">Empty</ToggleButton>
        <ToggleButton id="error">Error</ToggleButton>
      </ToggleButtonGroup>
      <Stack gap="content">
        <h3 className="medo-text-heading-sm">Members</h3>
        <ListView
          aria-label="Members"
          variant="card"
          isLoading={state === 'loading'}
          items={state === 'ready' ? MEMBERS : []}
          emptyState={
            state === 'error' ? (
              <EmptyState
                type="error"
                size="inline"
                title="The members could not be loaded"
                description="Your team is safe. Check your connection."
                action={{ label: 'Try again', onPress: retry }}
              />
            ) : (
              <EmptyState
                size="inline"
                title="You are the first one here"
                description="Invite people to work on projects together."
                action={{ label: 'Invite people', onPress: () => choose('ready') }}
              />
            )
          }
        >
          {(member) => <ListRow id={member.id} title={member.name} description={member.role} leading={<Avatar name={member.name} decorative />} />}
        </ListView>
      </Stack>
    </Stack>
  );
}
