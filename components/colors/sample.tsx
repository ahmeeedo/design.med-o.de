/** A small piece of a product in the colors of a theme, in Light or Dark whatever the page shows. A picture: inert. */
'use client';

import type { CSSProperties } from 'react';
import { Badge, Button, Card, Checkbox, Link, Switch, TextField, ToggleButton, ToggleButtonGroup } from '@med-o/ui';
import { SIGHT, type Vision } from './advice';
import type { Mode } from './check';
import styles from './colors.module.css';

export type Seen = 'all' | Vision | 'gray';
export const VISIONS: { id: Seen; name: string; description?: string }[] = [
  { id: 'all', name: 'People with full color vision' },
  { id: 'deutan', name: 'People who do not see green', description: 'Deuteranopia, the most common group' },
  { id: 'protan', name: 'People who do not see red', description: 'Protanopia, red also looks darker' },
  { id: 'tritan', name: 'People who do not see blue', description: 'Tritanopia, rare' },
  { id: 'gray', name: 'People who see no colors', description: 'Achromatopsia, very rare' },
];

/** The filters behind “Seen by”: the browser applies them in linear RGB, as the matrices ask for. */
export function VisionFilters() {
  return (
    <svg className={styles.filters} aria-hidden="true">
      {(Object.keys(SIGHT) as Vision[]).map((vision) => (
        <filter key={vision} id={`seen-${vision}`}>
          <feColorMatrix values={[0, 3, 6].map((row) => `${SIGHT[vision].slice(row, row + 3).join(' ')} 0 0`).join(' ') + ' 0 0 0 1 0'} />
        </filter>
      ))}
    </svg>
  );
}

export function Sample({ mode, vars, seen }: { mode: Mode; vars: CSSProperties; seen: Seen }) {
  const filter = seen === 'all' ? undefined : seen === 'gray' ? 'grayscale(1)' : `url(#seen-${seen})`;
  return (
    <div className={styles.sample} data-theme={mode} style={{ ...vars, filter }} inert aria-hidden="true">
      <Card title="Team plan" subtitle="For up to 20 people." headingLevel={4}>
        <div className="medo-stack medo-gap-content">
          <ToggleButtonGroup aria-label="Billing" variant="segmented" defaultSelectedKeys={['year']} selectionMode="single">
            <ToggleButton id="year">Yearly</ToggleButton>
            <ToggleButton id="month">Monthly</ToggleButton>
          </ToggleButtonGroup>
          <TextField label="Email" defaultValue="lea@acme.io" />
          <div className={styles.row}>
            <Checkbox defaultSelected>Send the invoice</Checkbox>
            <Badge tone="brand">New</Badge>
          </div>
          <Switch defaultSelected>Renew automatically</Switch>
          <div className={styles.row}>
            <Button>Save changes</Button>
            <Button variant="secondary">Cancel</Button>
          </div>
        </div>
      </Card>
      <p className="medo-text-body-sm">
        Text on the page with <Link href="#sample">a link in your color</Link>.
      </p>
      <div className={styles.bold}>
        <p className="medo-text-heading-sm">A bold area</p>
        <p className="medo-text-body-sm">Smaller text on it is the hardest to read.</p>
      </div>
    </div>
  );
}
