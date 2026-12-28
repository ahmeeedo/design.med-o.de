/**
 * Whether a choice of the Playground is a Select or a row of segments: from five options on, or when the row would be
 * wider than its place. The browser asks it for the field (components/playground.tsx), the build for the route
 * (components/mdx/components.tsx).
 */

/** About 8 px a letter and 24 px of padding per segment: how wide a segmented group gets. */
const segmentsWidth = (labels: readonly string[]) => labels.reduce((width, label) => width + label.length * 8 + 24, 0);
/** What fits beside the label in the bar and inside the Popover (size lg, 400 wide, with its padding). */
const SEGMENTS_FIT = 340;

export const needsSelect = (labels: readonly string[]) => labels.length >= 5 || segmentsWidth(labels) > SEGMENTS_FIT;
