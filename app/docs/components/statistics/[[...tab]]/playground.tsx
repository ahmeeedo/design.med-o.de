/**
 * The Stat on its docs page: the Playground stage. It brings the label, the number and the change, which are texts
 * and numbers and stay in Storybook, and maps the name of an icon to the icon. The Playground passes the control
 * values by name; “none” of trend and tone is no value.
 */
'use client';

import type { ReactNode } from 'react';
import { ShoppingCart, Users } from 'lucide-react';
import { Stat, type StatProps } from '@med-o/ui/stat';

const ICONS: Record<string, ReactNode> = { none: undefined, users: <Users />, cart: <ShoppingCart /> };

type Values = Pick<StatProps, 'size' | 'variant' | 'order' | 'layout' | 'isLoading'> & { trend?: StatProps['trend'] | 'none'; tone?: StatProps['tone'] | 'none'; icon?: string };

export function StatPlayground({ trend, tone, icon = 'none', ...values }: Values) {
  const direction = trend === 'none' ? undefined : trend;
  return (
    <Stat
      {...values}
      label="Revenue"
      value={12480}
      formatOptions={{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }}
      change={direction === 'down' ? '-8.2%' : direction === 'flat' ? '0%' : direction ? '+8.2%' : undefined}
      comparison={direction ? 'from last week' : undefined}
      trend={direction}
      tone={tone === 'none' ? undefined : tone}
      icon={ICONS[icon]}
    />
  );
}
