/**
 * The overview MDX map: contentComponents (content.tsx) plus the blocks of the overview pages, each filled from the
 * installed packages or from data the site has once. Only the overview route uses it.
 *
 *   <Reasons />          the six reasons of the Showcase page.
 *   <ResourceLinks />    the links to Storybook, Figma, GitHub and npm.
 *   <StatusTable />      every component with its status, its screen reader tests and its newest changelog entry.
 *   <MigrationSteps />   the breaking changes by version. Its versions join “On this page” (DATA_BLOCKS in docs-page.tsx).
 *   <ButtonLink href="…"> the one way on at the end of the Introduction.
 */
import type { MDXComponents } from 'mdx/types';
import { Button, Link, Stack } from '@med-o/ui';
import { MigrationSteps } from '../migration-steps';
import { Reasons } from '../reasons';
import { RESOURCES } from '../site-data';
import { StatusTable } from '../status-table';
import { contentComponents } from './content';

function ResourceLinks() {
  return (
    <Stack direction="horizontal" gap="content" wrap>
      {RESOURCES.map((resource) => (
        <Link key={resource.href} href={resource.href} variant="standalone" external target="_blank">
          {resource.label}
        </Link>
      ))}
    </Stack>
  );
}

/** A button as wide as its text; a section stretches its children. */
function ButtonLink({ href, children }: { href: string; children: string }) {
  return (
    <div>
      <Button href={href}>{children}</Button>
    </div>
  );
}

export const overviewComponents: MDXComponents = {
  ...contentComponents,
  ButtonLink,
  MigrationSteps,
  Reasons,
  ResourceLinks,
  StatusTable,
};
