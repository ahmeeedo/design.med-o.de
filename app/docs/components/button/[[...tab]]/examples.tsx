/**
 * The Button on its docs page: the examples of the MDX that need an icon or a fixed width. Icons are elements of
 * lucide-react, so they come from client code; every other example is written in the MDX.
 */
'use client';

import { ArrowRight, Download } from 'lucide-react';
import { Button, ButtonGroup } from '@med-o/ui/button';

/** Every part at once: the container, an icon and the label. Secondary, so the lines of the image show on it. */
export function ButtonAnatomy() {
  return (
    <Button variant="secondary" size="lg" startIcon={<Download />}>
      Export report
    </Button>
  );
}

/** The three sizes below each other, so each height line stands beside its own button. */
export function ButtonSizeSpec() {
  return (
    <div className="medo-stack medo-stack--align-start medo-gap-group">
      <Button size="sm">Save changes</Button>
      <Button>Save changes</Button>
      <Button size="lg">Save changes</Button>
    </div>
  );
}

/** Two buttons of one group. The header group stays in one row on a phone, so the gap is there at every width. */
export function ButtonGapSpec() {
  return (
    <ButtonGroup context="header">
      <Button variant="secondary">Cancel</Button>
      <Button>Save changes</Button>
    </ButtonGroup>
  );
}

/** Size md with an icon: height, side padding, gap and icon size. Secondary, as in the anatomy. */
export function ButtonStructureSpec() {
  return (
    <Button variant="secondary" startIcon={<Download />}>
      Export monthly report
    </Button>
  );
}

export function ButtonIcons() {
  return (
    <ButtonGroup context="content">
      <Button variant="secondary" startIcon={<Download />}>
        Export
      </Button>
      <Button variant="secondary" endIcon={<ArrowRight />}>
        Continue
      </Button>
    </ButtonGroup>
  );
}

export function ButtonFullWidth() {
  return <Button style={{ inlineSize: '100%' }}>Sign in</Button>;
}

/** As wide as the frame: a footer spans the surface it closes. */
const FILL = { flexGrow: 1 } as const;

export function ButtonFooter() {
  return (
    <div style={FILL}>
      <ButtonGroup context="footer" destructive={<Button variant="ghost-danger">Delete</Button>}>
        <Button variant="secondary">Cancel</Button>
        <Button>Save changes</Button>
      </ButtonGroup>
    </div>
  );
}

export function ButtonHeader() {
  return (
    <div className="medo-stack medo-stack--horizontal medo-stack--align-center medo-stack--justify-between" style={FILL}>
      <p className="medo-text-heading-sm">Invoices</p>
      <ButtonGroup context="header">
        <Button size="sm" variant="secondary">
          Export
        </Button>
        <Button size="sm">New invoice</Button>
      </ButtonGroup>
    </div>
  );
}

export function ButtonContent() {
  return (
    <div className="medo-stack" style={FILL}>
      <p className="medo-text-body-md">Tell us what you need and get a price within one working day.</p>
      <ButtonGroup context="content">
        <Button href="#">Request a quote</Button>
        <Button href="#" variant="secondary">
          See prices
        </Button>
      </ButtonGroup>
    </div>
  );
}
