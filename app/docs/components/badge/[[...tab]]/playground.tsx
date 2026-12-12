/**
 * The Badge on its docs page: the Playground stage. A Badge is complete with a label, but its `icon` takes an
 * element and the manifest's control names one ("check", "clock"), so the stage maps the name to the icon. It also
 * gives every tone the status of an invoice it stands for, instead of one label for all. The Playground passes the
 * control values by name (`tone`, `size`, `dot`, `icon`).
 */
'use client';

import type { ReactNode } from 'react';
import { CircleCheck, Clock, Info } from 'lucide-react';
import { Badge, type BadgeTone } from '@med-o/ui/badge';

type IconName = 'none' | 'check' | 'clock' | 'info';

/** The status of an invoice each tone stands for. */
const LABELS: Record<BadgeTone, string> = {
  neutral: 'Draft',
  brand: 'New',
  success: 'Paid',
  warning: 'Due soon',
  danger: 'Overdue',
  info: 'In review',
};

const ICONS: Record<IconName, ReactNode> = {
  none: undefined,
  check: <CircleCheck />,
  clock: <Clock />,
  info: <Info />,
};

/** One status label. As in the component, the dot wins over the icon: the icon shows when the dot is off. */
export function BadgePlayground({ tone = 'success', size, dot, icon = 'none' }: { tone?: BadgeTone; size?: 'sm' | 'md'; dot?: boolean; icon?: IconName }) {
  return (
    <Badge tone={tone} size={size} dot={dot} icon={ICONS[icon]}>
      {LABELS[tone]}
    </Badge>
  );
}
