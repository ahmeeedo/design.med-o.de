/**
 * The live examples on Home: three rows of cards with a different number of cards each, by the width of the window.
 * Every card is a small piece of a product that works (home-cards.tsx). The last row fades out below the question
 * that leads to Create: it is a picture of what comes next, so it takes no press and no focus, and assistive
 * technology leaves it out.
 * The cards load after the page (lazy.tsx): the static HTML holds the text of the page, the examples follow.
 * Create shows the same cards as its patterns, all of them and in columns (Patterns).
 */
'use client';

import { useState, type ComponentType } from 'react';
import { Button, Card, RatingField, TextField, toast } from '@med-o/ui';
import { ExampleSandbox } from '../example-sandbox';
import { BookingCard, CartCard, CustomerCard, FilesCard, OrdersCard, PackageCard, RevenueCard, ScanCard, SettingsCard, TeamCard, TodayCard, c } from './home-cards';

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

/** Three rows with a different number of cards. The widths of the window decide how many of a row show. */
const ROWS: ComponentType[][] = [
  [RevenueCard, TeamCard, CustomerCard, SettingsCard],
  [OrdersCard, CartCard, ScanCard],
  [BookingCard, FilesCard, PackageCard, TodayCard, FeedbackCard],
];

export function HomeExamples() {
  return (
    <ExampleSandbox className={c('rows')}>
      {ROWS.map((row, i) => (
        <div key={i} className={c('rows__row')} data-row={i + 1} {...(i === 2 && { inert: true, 'aria-hidden': true })}>
          {row.map((Each, k) => (
            <Each key={k} />
          ))}
        </div>
      ))}
    </ExampleSandbox>
  );
}

/** The patterns of Create: every card in columns, with the table over the whole width between them. */
export function Patterns() {
  return (
    <ExampleSandbox className={c('wall')}>
      {[RevenueCard, CartCard, TeamCard, CustomerCard, ScanCard, SettingsCard].map((Each, i) => (
        <Each key={i} />
      ))}
      <div className={c('wall__wide')}>
        <OrdersCard />
      </div>
      {[BookingCard, FilesCard, PackageCard, TodayCard, FeedbackCard].map((Each, i) => (
        <Each key={i} />
      ))}
    </ExampleSandbox>
  );
}
