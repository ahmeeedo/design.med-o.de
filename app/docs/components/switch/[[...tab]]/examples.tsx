/**
 * The examples of the Switch page that need more than MDX can write: the saving switch holds its state and a timer,
 * and the settings list and the disabled pair need a surface with a width. Every switch has its own name, because
 * all of them are on one page.
 */
'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Switch } from '@med-o/ui/switch';

/**
 * A piece of surface/default that fills the example frame, as a settings panel does in a product. A switch with its
 * label at the start needs the width, and a disabled track would be hard to see on the frame itself.
 */
function Panel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      role="group"
      aria-label={label}
      className="medo-stack medo-gap-content"
      style={{
        flex: 'auto',
        padding: 'var(--medo-space-4)',
        borderRadius: 'var(--medo-radius-md)',
        backgroundColor: 'var(--medo-color-surface-default)',
      }}
    >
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

/** Disabled, on and off, each with the reason in its description. */
export function SwitchDisabled() {
  return (
    <Panel label="Workspace rules">
      <Switch isDisabled defaultSelected description="Set by your workspace admin.">
        Two-step sign-in
      </Switch>
      <Switch isDisabled description="Not part of your plan.">
        Guest uploads
      </Switch>
    </Panel>
  );
}
