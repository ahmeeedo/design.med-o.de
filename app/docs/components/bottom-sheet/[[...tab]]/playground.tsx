/**
 * The Bottom Sheet on its docs page: the Playground stage. A sheet is an overlay, so the stage is the button that
 * opens it, with a title, a short text and a footer. The Playground passes the control values by name (`height`).
 * `isDismissable` is not among the controls: it is on by default, and a switch on the page would start off.
 */
'use client';

import { BottomSheet, type BottomSheetProps } from '@med-o/ui/bottom-sheet';
import { Button } from '@med-o/ui/button';
import { DialogTrigger } from '@med-o/ui/dialog';

/** Sharing a project: who can see it, and the button that copies the link and closes the sheet. */
export function BottomSheetPlayground({ height }: { height?: BottomSheetProps['height'] }) {
  return (
    <DialogTrigger>
      <Button>Share project</Button>
      <BottomSheet
        title="Share project"
        height={height}
        footer={(close) => (
          <Button size="lg" onPress={close}>
            Copy link
          </Button>
        )}
      >
        <div style={{ paddingInline: 'var(--medo-space-4)', paddingBlockEnd: 'var(--medo-space-4)' }}>
          <p className="medo-text-body-md medo-text-secondary">
            Everyone with the link can view the project. You can turn this off at any time in the settings.
          </p>
        </div>
      </BottomSheet>
    </DialogTrigger>
  );
}
