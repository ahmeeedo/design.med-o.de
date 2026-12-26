/**
 * The live examples of the pattern pages, one per page. All pattern pages share one route, so each example is a module
 * of its own (next/dynamic): a page loads its example and not those of the others. They are in the static HTML.
 * An example that is new here is in the MDX map of the patterns (components/mdx/patterns.tsx) by itself.
 */
'use client';

import dynamic from 'next/dynamic';

export const ContactForm = dynamic(() => import('./form').then((m) => m.ContactForm));
export const DeleteFiles = dynamic(() => import('./delete').then((m) => m.DeleteFiles));
export const FeedbackPlaces = dynamic(() => import('./give-feedback').then((m) => m.FeedbackPlaces));
export const HelpSearch = dynamic(() => import('./search').then((m) => m.HelpSearch));
export const MemberList = dynamic(() => import('./loading-empty-error').then((m) => m.MemberList));
export const OrderFilter = dynamic(() => import('./filter-a-list').then((m) => m.OrderFilter));
export const ProfileSettings = dynamic(() => import('./save-changes').then((m) => m.ProfileSettings));
export const SignUpSteps = dynamic(() => import('./multi-step-form').then((m) => m.SignUpSteps));
