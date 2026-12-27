/** The screens with a page of their own at /screens/<name>. Plain data, for the route and for the pattern pages. */
export const SCREEN_NAMES = ['checkout', 'orders', 'settings', 'sign-in'] as const;

export type ScreenName = (typeof SCREEN_NAMES)[number];
