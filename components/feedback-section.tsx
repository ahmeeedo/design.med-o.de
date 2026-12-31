/**
 * The Feedback section at the end of every docs page and tab: a "##" heading, as in "On this page", and a Note of the
 * library with a short text. Its link opens a prefilled issue in the docs repo. A Note takes no buttons, so the way
 * to the issue is a link inside the text. The template adds the section; MDX never does, so it is not part of the
 * content schema.
 */
import { Link } from '@med-o/ui';
import { Note } from '@med-o/ui/note';
import { Heading } from './heading';
import { FEEDBACK_URL, issueUrl } from './site-data';

/** The heading's id; "On this page" links to it. */
export const FEEDBACK_ID = 'feedback';

/** The words of a text that become the link. A text without them gets them as its last sentence. */
const LINK_TEXT = 'Open an issue on GitHub';

/** The texts when the page brings none. */
const DEFAULT_TEXT = {
  title: 'Help us improve this page',
  text: `Something missing or wrong? ${LINK_TEXT}.`,
};

export function FeedbackSection({
  title,
  route,
  text = DEFAULT_TEXT,
}: {
  title: string;
  route: string;
  /** Own title and text, e.g. on the Changelog. */
  text?: { title: string; text: string };
}) {
  const whole = text.text.includes(LINK_TEXT) ? text.text : `${text.text} ${LINK_TEXT}.`;
  const [before, after] = whole.split(LINK_TEXT);
  return (
    <section className="medo-prose" data-pagefind-ignore="all" data-print="no">
      <Heading level={2} id={FEEDBACK_ID}>
        Give feedback
      </Heading>
      <Note title={text.title}>
        {before}
        <Link href={issueUrl(FEEDBACK_URL, `Feedback: ${title}`, `Page: ${route}`)} external target="_blank">
          {LINK_TEXT}
        </Link>
        {after}
      </Note>
    </section>
  );
}
