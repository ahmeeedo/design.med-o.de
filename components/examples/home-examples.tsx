/**
 * The live examples on Home and the patterns of Create: the same cards, as a wall (wall.tsx). Every card is a small
 * piece of a product that works (home-cards.tsx). Home shows the top of the wall, which fades out above the question
 * that leads to Create. Create shows all of it.
 * The cards of Home load after the page (lazy.tsx): the static HTML holds the text of the page, the examples follow.
 */
'use client';

import { useState } from 'react';
import { Button, Card, RatingField, TextField, toast } from '@med-o/ui';
import { BookingCard, CartCard, CustomerCard, FilesCard, OrdersCard, PackageCard, RevenueCard, ScanCard, SettingsCard, TeamCard, TodayCard, c } from './home-cards';
import { Wall, type WallCard } from './wall';

function FeedbackCard() {
  const [score, setScore] = useState(4);
  return (
    <Card title="Give feedback" subtitle="How was your visit?" headingLevel={2}>
      <form
        className="medo-stack medo-gap-content"
        onSubmit={(event) => {
          event.preventDefault();
          toast('Thank you for your feedback');
        }}
      >
        <RatingField label="Your rating" value={score} onChange={setScore} />
        <TextField label="What can we do better?" multiline characterLimit={200} placeholder="Tell us in a sentence or two." />
        <Button type="submit" className={c('ex-full')}>
          Send feedback
        </Button>
      </form>
    </Card>
  );
}

/**
 * The cards in the order of the wall; each goes to the lane that is shortest then. The table needs the room of two
 * lanes and stands at the top. The order puts the short cards below it and the tall ones last, so that on Home the
 * cards in full view end near each other and the tall cards are the ones that fade.
 */
const CARDS: WallCard[] = [
  { key: 'revenue', card: <RevenueCard /> },
  { key: 'team', card: <TeamCard /> },
  { key: 'orders', card: <OrdersCard />, wide: true },
  { key: 'customer', card: <CustomerCard /> },
  { key: 'settings', card: <SettingsCard /> },
  { key: 'package', card: <PackageCard /> },
  { key: 'today', card: <TodayCard /> },
  { key: 'cart', card: <CartCard /> },
  { key: 'scan', card: <ScanCard /> },
  { key: 'booking', card: <BookingCard /> },
  { key: 'files', card: <FilesCard /> },
  { key: 'feedback', card: <FeedbackCard /> },
];

export function HomeExamples() {
  return <Wall cards={CARDS} cut />;
}

/** The patterns of Create: the whole wall. */
export function Patterns() {
  return <Wall cards={CARDS} />;
}
