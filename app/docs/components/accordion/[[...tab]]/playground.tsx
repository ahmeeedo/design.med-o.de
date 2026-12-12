/**
 * The Accordion on its docs page: the Playground stage. An accordion needs its sections, and the sections take icons
 * and a badge as elements, so the composition lives here on the client. The Playground passes the control values by
 * name (`size`).
 */
'use client';

import { Bell, CreditCard, Lock, User } from 'lucide-react';
import { Accordion, AccordionItem } from '@med-o/ui/accordion';
import { Badge } from '@med-o/ui/badge';
import { Switch } from '@med-o/ui/switch';

/** As wide as a column of text, and narrower when the stage is. An accordion fills its container. */
const WIDTH = { flexBasis: 'var(--medo-size-width-3xl)' } as const;

/** The settings of one account: four sections, the one with the switches open, one with a status in a badge. */
export function AccordionPlayground({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const text = size === 'lg' ? 'medo-text-body-md medo-text-secondary' : 'medo-text-body-sm medo-text-secondary';
  return (
    <div style={WIDTH}>
      <Accordion size={size} defaultExpandedKeys={['notifications']}>
        <AccordionItem id="profile" icon={<User />} title="Profile" description="Name, photo and language">
          <p className={text}>Your name and photo are visible to your team.</p>
        </AccordionItem>
        <AccordionItem id="notifications" icon={<Bell />} title="Notifications" description="Email and push">
          <div className="medo-stack">
            <Switch labelPosition="start" description="Weekly summary and mentions" defaultSelected>
              Email notifications
            </Switch>
            <Switch labelPosition="start" description="Instant alerts on this device">
              Push notifications
            </Switch>
          </div>
        </AccordionItem>
        <AccordionItem
          id="billing"
          icon={<CreditCard />}
          title="Billing"
          description="Plan, invoices and payment method"
          badge={
            <Badge tone="danger" size="sm">
              Payment failed
            </Badge>
          }
        >
          <p className={text}>The last payment could not be collected. Update your payment method to keep your plan.</p>
        </AccordionItem>
        <AccordionItem id="security" icon={<Lock />} title="Security" description="Password and two-factor authentication">
          <p className={text}>Two-factor authentication is on.</p>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
