/**
 * Text from the package manifest as it is written there: plain sentences with inline code in backticks
 * ("Submit a form (`type="submit"`)."). The code parts render as the library Code, the rest as text. Texts of this
 * site may hold a link to another site too: [NV Access](https://…). Server-safe.
 */
import { Code, Link } from '@med-o/ui';

/** A sentence starts with a capital letter; the changesets continue after a colon in lowercase. Code stays as it is. */
export const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export function RichText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\[[^\]]+\]\(https:[^)]+\))/);
  return (
    <>
      {parts.map((part, index) => {
        if (index % 2 === 0) return part;
        const link = /^\[([^\]]+)\]\((.+)\)$/.exec(part);
        if (!link) return <Code key={index}>{part.slice(1, -1)}</Code>;
        return (
          <Link key={index} href={link[2]} external target="_blank">
            {link[1]}
          </Link>
        );
      })}
    </>
  );
}
