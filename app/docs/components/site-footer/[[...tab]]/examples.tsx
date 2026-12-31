/**
 * The examples of the Site Footer page's MDX: the footer of the Harbor website in its three sizes. Its parts are
 * elements passed as props, so the compositions live here on the client. A footer runs from edge to edge of its
 * place, so each example takes the whole width of its frame.
 */
'use client';

import { useState, type ReactNode } from 'react';
import { Stack } from '@med-o/ui/layout';
import { FooterGroup, FooterLink, SiteFooter } from '@med-o/ui/site-footer';
import { ThemeSwitch } from '@med-o/ui/theme-switch';
import { Logo } from '../../../../../components/screens/logo';

const Wide = ({ children }: { children: ReactNode }) => <div style={{ inlineSize: '100%' }}>{children}</div>;

/** The logo is a link to the start page. Its name holds the visible name (WCAG 2.5.3). */
const logo = (
  <a href="#home" aria-label="Harbor home" className="medo-text-primary" style={{ textDecoration: 'none' }}>
    <Logo />
  </a>
);

const legal = (
  <>
    <FooterLink href="#imprint">Imprint</FooterLink>
    <FooterLink href="#privacy">Privacy</FooterLink>
    <FooterLink href="#accessibility">Accessibility</FooterLink>
  </>
);

/** A switch that keeps its choice to itself, so the page stays as it is. */
function Appearance() {
  const [theme, setTheme] = useState<'system' | 'light' | 'dark'>('system');
  return <ThemeSwitch value={theme} onChange={setTheme} />;
}

/** One line: the copyright and the legal links. */
export function FooterSmall() {
  return (
    <Wide>
      <SiteFooter aria-label="Footer, one line" copyright="© 2026 Harbor" legal={legal} />
    </Wide>
  );
}

/** A logo and the main links in one row. */
export function FooterMedium() {
  return (
    <Wide>
      <SiteFooter
        aria-label="Footer, medium"
        logo={logo}
        links={
          <>
            <FooterLink href="#features">Features</FooterLink>
            <FooterLink href="#pricing">Pricing</FooterLink>
            <FooterLink href="#help">Help</FooterLink>
            <FooterLink href="#contact">Contact</FooterLink>
          </>
        }
        copyright="© 2026 Harbor"
        legal={legal}
        actions={<Appearance />}
      />
    </Wide>
  );
}

/** Groups of links, with a sentence about the product. */
export function FooterLarge() {
  return (
    <Wide>
      <SiteFooter aria-label="Footer, large" logo={logo} description="Shipping for small shops, from the label to the door." copyright="© 2026 Harbor" legal={legal} actions={<Appearance />}>
        <FooterGroup title="Product">
          <FooterLink href="#features">Features</FooterLink>
          <FooterLink href="#pricing">Pricing</FooterLink>
          <FooterLink href="#tracking">Tracking</FooterLink>
        </FooterGroup>
        <FooterGroup title="Company">
          <FooterLink href="#about">About</FooterLink>
          <FooterLink href="#jobs">Jobs</FooterLink>
          <FooterLink href="#press">Press</FooterLink>
        </FooterGroup>
        <FooterGroup title="Help">
          <FooterLink href="#guides">Guides</FooterLink>
          <FooterLink href="#contact">Contact</FooterLink>
          <FooterLink href="https://status.example.com" external target="_blank">
            Status
          </FooterLink>
        </FooterGroup>
      </SiteFooter>
    </Wide>
  );
}

/** Names of groups: what they hold, or words that say nothing. */
export function FooterGroupNames({ good }: { good?: boolean }) {
  const names = good ? ['Product', 'Company', 'Help'] : ['More', 'Links', 'Other'];
  return (
    <Stack direction="horizontal" gap="group">
      {names.map((name) => (
        <span key={name} className="medo-text-label-md-strong medo-text-primary">
          {name}
        </span>
      ))}
    </Stack>
  );
}
