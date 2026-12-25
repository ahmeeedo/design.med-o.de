/**
 * The examples of the Switch page that need more than MDX can write: the saving switch holds its state and a timer,
 * and the settings list needs a width. Every switch has its own name, because
 * all of them are on one page.
 */
'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Switch } from '@med-o/ui/switch';
import { ExampleToasts } from '../../../../../components/example-toasts';

/** A group that fills the example frame, as a settings panel does in a product: a switch with its label at the start needs the width. */
function Panel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="medo-stack medo-gap-content" style={{ flex: 'auto' }}>
      {children}
    </div>
  );
}

/** A settings list: the label first, every track on the end edge, one of them with a description. */
export function SwitchSettingsList() {
  return (
    <Panel label="Notify me about">
      <Switch labelPosition="start" defaultSelected description="When someone replies to you.">
        Comments
      </Switch>
      <Switch labelPosition="start">Shared files</Switch>
      <Switch labelPosition="start" defaultSelected>
        Weekly summary
      </Switch>
    </Panel>
  );
}

/**
 * While saving: a press starts a request that takes a second. Until it answers the switch shows a spinner and cannot
 * be toggled; then it takes the new value.
 */
export function SwitchSaving() {
  const [on, setOn] = useState(false);
  const [saving, setSaving] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <Switch
      isSelected={on}
      isLoading={saving}
      onChange={(value) => {
        setSaving(true);
        timer.current = setTimeout(() => {
          setOn(value);
          setSaving(false);
        }, 1200);
      }}
    >
      Auto-save
    </Switch>
  );
}

/** Saving fails: the switch stays where it was, and a Toast says so and offers another try. The second try works. */
export function SwitchSaveFailed() {
  const [on, setOn] = useState(false);
  const [saving, setSaving] = useState(false);
  const failed = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const save = (value: boolean) => {
    setSaving(true);
    timer.current = setTimeout(async () => {
      setSaving(false);
      if (failed.current) return setOn(value);
      failed.current = true;
      const { toast } = await import('@med-o/ui/toast');
      toast('Could not save “Version history”', { persistent: true, action: { label: 'Retry', onAction: () => save(value) } });
    }, 1200);
  };
  return (
    <>
      <Switch isSelected={on} isLoading={saving} onChange={save}>
        Version history
      </Switch>
      <ExampleToasts />
    </>
  );
}
