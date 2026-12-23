/**
 * The blocks of a component's Code tab that come from the package manifest (`parts`): the import, the parts and the
 * props. Written from the types of the installed version, so they never differ from what the editor shows. The Code tab
 * writes the headings, the examples and the notes itself (content/docs/components/<page>/code.mdx).
 *
 *   <ImportCode />   one block per path, with everything the page describes from it.
 *   <PartsTable />   each part in one sentence; the name leads to its props, a button copies its import.
 *   <PropsTables />  one table per part, required props marked, then the object types the props name.
 *
 * `entries` is the page's component, and what has no page of its own (Alert Dialog on the Dialog page).
 */
import { Fragment } from 'react';
import { Badge, Code, CodeBlock, Link, StaticTable } from '@med-o/ui';
import { highlight } from '@med-o/ui/highlight';
import type { ManifestComponent, ManifestPart, ManifestProp } from './manifest';
import { CopyImport } from './copy-import';
import { Heading } from './heading';
import { TableColumns } from './mdx/content';
import { RichText } from './rich-text';

type Entries = ManifestComponent[];

/** Every part once: Option belongs to Select and to its own list. */
const partsOf = (entries: Entries) => [...new Map(entries.flatMap((entry) => entry.parts).map((part) => [part.name, part])).values()];

/** "MenuItem" → "props-menu-item", the anchor of its table. */
const anchor = (name: string) => `props-${name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}`;

/** How the text names a part: `Menu`, but `toast()` for a function. */
const label = (part: ManifestPart) => (part.kind === 'function' ? `${part.name}()` : part.name);

/** Longest line of an import before its names go on lines of their own. */
const LINE = 80;

/** The import statement for the parts of one path. */
function importCode(path: string, parts: ManifestPart[]) {
  const names = parts.map((part) => part.name).sort((a, b) => a.localeCompare(b));
  const line = `import { ${names.join(', ')} } from '${path}';`;
  return line.length <= LINE ? line : `import {\n${names.map((name) => `  ${name},\n`).join('')}} from '${path}';`;
}

/** "@med-o/ui/alert-dialog" → "Alert Dialog", the title of its block. */
const titleOf = (path: string) =>
  path
    .split('/')
    .at(-1)!
    .replaceAll('-', ' ')
    .replace(/\b[a-z]/g, (letter) => letter.toUpperCase());

/** One block per path: what stands in it is used together, and each one is copied on its own. */
export async function ImportCode({ entries }: { entries: Entries }) {
  const paths = [...Map.groupBy(partsOf(entries), (part) => part.import)];
  return (
    <>
      <div className="medo-stack medo-gap-content" translate="no">
        {await Promise.all(
          paths.map(async ([path, parts]) => {
            const code = importCode(path, parts);
            return (
              <CodeBlock
                key={path}
                code={code}
                language="tsx"
                tokens={await highlight(code, 'tsx')}
                title={paths.length > 1 ? titleOf(path) : undefined}
                copyable
                aria-label="Import"
              />
            );
          }),
        )}
      </div>
      <p>
        Import only the names you use; the table below copies them one by one. All of them also come from <Code>@med-o/ui</Code>, and your bundle is the same size either way.
      </p>
    </>
  );
}

export function PartsTable({ entries }: { entries: Entries }) {
  return (
    <StaticTable variant="content" caption="Parts" captionHidden stack>
      <TableColumns headers={['Part', 'What it is', 'Import']} />
      <thead>
        <tr>
          <th scope="col">Part</th>
          <th scope="col">What it is</th>
          <th scope="col">Import</th>
        </tr>
      </thead>
      <tbody>
        {partsOf(entries).map((part) => (
          <tr key={part.name}>
            <td className="medo-table__cell--code" translate="no">
              {part.props.length > 0 ? <Link href={`#${anchor(part.name)}`}>{label(part)}</Link> : label(part)}
            </td>
            <td>
              <RichText text={part.description} />
            </td>
            <td>
              <CopyImport name={part.name} path={part.import} />
            </td>
          </tr>
        ))}
      </tbody>
    </StaticTable>
  );
}

function Rows({ name, first, rows }: { name: string; first: string; rows: ManifestProp[] }) {
  return (
    <StaticTable variant="content" caption={name} captionHidden>
      <TableColumns headers={[first, 'Type', 'Description']} />
      <thead>
        <tr>
          <th scope="col">{first}</th>
          <th scope="col">Type</th>
          <th scope="col">Description</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((prop) => (
          <tr key={prop.name}>
            <td>
              <span className="medo-stack medo-stack--align-start medo-gap-inline">
                <Code>{prop.name}</Code>
                {prop.required && (
                  <Badge tone="info" size="sm">
                    Required
                  </Badge>
                )}
              </span>
            </td>
            <td>
              <span className="medo-stack medo-stack--align-start medo-gap-inline">
                <Code>{prop.type ?? 'unknown'}</Code>
                {prop.default !== undefined && (
                  <span className="medo-text-secondary">
                    Default <Code>{prop.default}</Code>
                  </span>
                )}
              </span>
            </td>
            <td className="medo-text-secondary">
              <RichText text={prop.description} />
            </td>
          </tr>
        ))}
      </tbody>
    </StaticTable>
  );
}

/** An object of texts (`UploadTexts`) needs no table: the names say it, and every text is optional where it is passed. */
const isTexts = (type: { name: string }) => /Texts?$/.test(type.name);

export function PropsTables({ entries }: { entries: Entries }) {
  const parts = partsOf(entries).filter((part) => part.props.length > 0);
  const types = [...new Map(parts.flatMap((part) => part.types ?? []).map((type) => [type.name, type])).values()];
  return (
    <div className="medo-stack medo-gap-group">
      {parts.map((part) => (
        <div key={part.name} className="medo-stack medo-gap-content">
          <Heading level={3} id={anchor(part.name)} translate="no">
            {label(part)}
          </Heading>
          <Rows name={label(part)} first={part.kind === 'component' ? 'Prop' : 'Argument'} rows={part.props} />
          {part.htmlAttributes && (
            <p>
              Also takes the HTML attributes of its element, such as <Code>id</Code> and <Code>aria-labelledby</Code>.
            </p>
          )}
        </div>
      ))}
      {types.map((type) => (
        <div key={type.name} className="medo-stack medo-gap-content">
          <Heading level={3} id={anchor(type.name)} translate="no">
            {type.name}
          </Heading>
          {isTexts(type) ? (
            <p>
              The texts you can replace:{' '}
              {type.fields.map((field, index) => (
                <Fragment key={field.name}>
                  {index > 0 && ', '}
                  <Code>{field.name}</Code>
                </Fragment>
              ))}
              . Pass only the ones you change.
            </p>
          ) : (
            <Rows name={type.name} first="Field" rows={type.fields} />
          )}
        </div>
      ))}
    </div>
  );
}
