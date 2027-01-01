/** The window of “How it works” (how-it-works.tsx): what the page does, how to use it, what it checks and what comes out. */
'use client';

import { Dialog, Link } from '@med-o/ui';

export function HowItWorksDialog({ checks, isOpen, onOpenChange }: { checks: number; isOpen: boolean; onOpenChange: (isOpen: boolean) => void }) {
  return (
    <Dialog
      title="How the color checker works"
      description="It tells you whether people can read and use a product in your colors, and what to do when they cannot."
      size="md"
      mobile="sheet"
      isOpen={isOpen}
      onOpenChange={onOpenChange}
    >
      <div className="medo-prose">
        <h3>Create a theme</h3>
        <ol>
          <li>Enter your theme color, the color of your brand. Choose a base color, the gray for text, lines and backgrounds.</li>
          <li>See at once whether your colors pass.</li>
          <li>If they do not, choose one of our recommendations. Most of them keep your color and change what stands on it.</li>
          <li>Look at the result in Light and Dark, also through the eyes of people who are color blind.</li>
          <li>Save the theme under a name, to use it in Create.</li>
        </ol>
        <h3>Contrast checker</h3>
        <p>Enter two colors, one for the text and one for the background. You see the contrast between them, and whether it is enough for normal text, large text and icons.</p>
        <h3>What is checked</h3>
        <p>{`We measure ${checks} pairs of colors for text, controls and charts, in Light and Dark. The minimum comes from WCAG 2.2, level AA, the standard most laws on accessibility refer to:`}</p>
        <ul>
          <li>Text needs a contrast of 4.5 : 1 to its background.</li>
          <li>Controls, such as a checkbox or the edge of a field, and the colors of charts need 3 : 1.</li>
        </ul>
        <h3>What the result means</h3>
        <p>If everything passes, your colors meet these minimums. Colors are only one part of accessibility: check clear words, a good order and the keyboard yourself.</p>
        <p>
          Read more in the <Link href="/docs/foundations/colors/guidelines">guidelines for colors</Link>, and in <Link href="/docs/guides/theming">Theming</Link> how your app takes a theme.
        </p>
      </div>
    </Dialog>
  );
}
