/**
 * The three screen readers the project tests with: how to turn each on and off and which key or gesture stands for a
 * word in the steps ("Activate", "next element"). One source for the tutorial on every component page
 * (a11y-blocks.tsx) and the tables of the guide (screen-reader-tables.tsx). Texts are plain sentences with keys in
 * backticks (rich-text.tsx).
 */

export interface ScreenReader {
  id: 'nvda' | 'voiceover' | 'talkback';
  name: string;
  /** Where it runs, as the results name it. */
  setup: string;
  /** What to do before the first step, in order. */
  start: string[];
  /** One line each, for the table of the guide. */
  on: string;
  off: string;
  /** After the test, as a whole sentence. */
  stop: string;
  /** The versions field of a report. */
  versions: string;
}

export const SCREEN_READERS: readonly ScreenReader[] = [
  {
    id: 'nvda',
    name: 'NVDA',
    setup: 'Windows',
    start: [
      'Install NVDA from [NV Access](https://www.nvaccess.org/download/). It is free.',
      'Open this page in Chrome, then press `Ctrl + Alt + N` to start NVDA.',
      'Put the mouse aside. NVDA also reads what is under the pointer, and that mixes up the result.',
    ],
    on: 'Install it from [NV Access](https://www.nvaccess.org/download/), then press `Ctrl + Alt + N`.',
    off: 'Press `NVDA + Q`, then `Enter`. The NVDA key is `Insert`.',
    stop: 'When you are done, press `Insert + Q` and `Enter` to turn NVDA off.',
    versions: 'NVDA 2026.3, Chrome 156, Windows 11',
  },
  {
    id: 'voiceover',
    name: 'VoiceOver',
    setup: 'iPhone',
    start: [
      'Set the shortcut first: Settings > Accessibility > Accessibility Shortcut > VoiceOver. With VoiceOver on, every tap works differently, and the shortcut is the quick way out.',
      'Open this page in Safari on the iPhone.',
      'Press the side button three times, or the Home button on an iPhone that has one. You can also say “Hey Siri, turn on VoiceOver”.',
    ],
    on: 'Settings > Accessibility > VoiceOver, or say “Hey Siri, turn on VoiceOver”.',
    off: 'The same switch, press the side button three times, or say “Hey Siri, turn off VoiceOver”.',
    stop: 'When you are done, press the side button three times again or say “Hey Siri, turn off VoiceOver”.',
    versions: 'iOS 27.0.1, Safari',
  },
  {
    id: 'talkback',
    name: 'TalkBack',
    setup: 'Android',
    start: [
      'Set the shortcut first: Settings > Accessibility > TalkBack > TalkBack shortcut. With TalkBack on, every tap works differently, and the shortcut is the quick way out.',
      'Open this page in Chrome on the phone.',
      'Hold both volume buttons until TalkBack speaks. You can also say “Hey Google, turn on TalkBack”.',
    ],
    on: 'Settings > Accessibility > TalkBack, or say “Hey Google, turn on TalkBack”.',
    off: 'The same switch, hold both volume buttons, or say “Hey Google, turn off TalkBack”.',
    stop: 'When you are done, hold both volume buttons again or say “Hey Google, turn off TalkBack”.',
    versions: 'Android 13, Chrome 156',
  },
];

/** The steps for one screen reader: “With NVDA: …” and “On the phone: …” stand only where they apply. */
export const stepsFor = (reader: ScreenReader, steps: [string, string][]) =>
  steps.filter(([action]) => !action.startsWith(reader.id === 'nvda' ? 'On the phone: ' : 'With NVDA: '));

export interface Gesture {
  /** As the steps say it. */
  action: string;
  /** Steps that need it; without it, every test does. */
  when?: RegExp;
  keys: Record<ScreenReader['id'], string>;
}

export const GESTURES: readonly Gesture[] = [
  {
    action: 'Go to the heading “…”',
    keys: {
      nvda: '`H` until you hear it',
      voiceover: 'Turn two fingers like a dial until you hear “Headings”, then swipe down',
      talkback: 'Swipe up then down until you hear “Headings”, then swipe down',
    },
  },
  {
    action: 'Next or previous element',
    keys: { nvda: '`Down arrow` or `Up arrow`', voiceover: 'Swipe right or left', talkback: 'Swipe right or left' },
  },
  {
    action: 'Tab',
    when: /\bTab\b(?! skips)/,
    keys: { nvda: '`Tab`, which moves the focus as for a keyboard user', voiceover: 'Swipe right to the element', talkback: 'Swipe right to the element' },
  },
  {
    action: 'Activate',
    when: /activate|turn on|\bset\b|show the/i,
    keys: { nvda: '`Enter` or `Space`', voiceover: 'Double-tap', talkback: 'Double-tap' },
  },
  {
    action: 'Type',
    when: /\btype “|fill in|\buse a\b|enter “/i,
    keys: {
      nvda: 'Type in the field: NVDA switches to focus mode on its own. If it does not, press `NVDA + Space`.',
      voiceover: 'Double-tap the field, then type',
      talkback: 'Double-tap the field, then type',
    },
  },
  {
    action: 'Arrow keys',
    when: /arrow/i,
    keys: { nvda: 'The four arrow keys in focus mode', voiceover: 'Swipe right or left', talkback: 'Swipe right or left' },
  },
  {
    action: 'Close or Esc',
    when: /\bEsc\b/,
    keys: { nvda: '`Esc`', voiceover: 'Two-finger scrub: a quick Z', talkback: 'Swipe down then left, or the Back button' },
  },
  {
    action: 'Stop speech',
    keys: { nvda: '`Ctrl`', voiceover: 'Two-finger tap', talkback: 'Two-finger tap' },
  },
];
