/**
 * The cards of Home and of the patterns in Create. Each is a small piece of a real product that works: the chart
 * follows the period, the cart counts, the list of the team grows. Built only from @med-o/ui; the chart and the code
 * to scan are drawings with the colors of the tokens. The classes of this file come from home-cards.module.css.
 */
'use client';

import { useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import {
  ArrowRight,
  Copy,
  Download,
  FileImage,
  FileSpreadsheet,
  FileText,
  Folder,
  FolderInput,
  Globe,
  Headphones,
  LampDesk,
  Mail,
  NotebookText,
  Pencil,
  RefreshCw,
  Share2,
  Trash2,
  TrendingUp,
  Upload,
  UserMinus,
} from 'lucide-react';
import {
  Avatar,
  Badge,
  Button,
  ButtonGroup,
  Calendar,
  Card,
  Cell,
  Checkbox,
  CodeField,
  Column,
  Combobox,
  DescriptionItem,
  DescriptionList,
  Divider,
  EmptyState,
  FileItem,
  IconButton,
  Link,
  List,
  ListItem,
  ListRow,
  ListRowIcon,
  ListView,
  Menu,
  MenuButton,
  MenuItem,
  MenuSection,
  MenuTrigger,
  NumberField,
  Option,
  Pagination,
  Person,
  ProgressBar,
  Row,
  Select,
  Stack,
  Stat,
  Step,
  Stepper,
  Submenu,
  Switch,
  Table,
  TableBody,
  TableHeader,
  Tag,
  TagGroup,
  TextField,
  ThemeSwitch,
  ToggleButton,
  ToggleButtonGroup,
  parseDate,
  toast,
  type BadgeTone,
  type TableProps,
  type Theme,
} from '@med-o/ui';
import styles from './home-cards.module.css';

/** Class names: those of this file come from its CSS module, the others are classes of the library. */
export const c = (names: string) =>
  names
    .split(' ')
    .map((name) => styles[name] ?? name)
    .join(' ');

const euro = (value: number, digits = 0) => value.toLocaleString('en-US', { style: 'currency', currency: 'EUR', minimumFractionDigits: digits, maximumFractionDigits: digits });
const first = <T,>(keys: Iterable<T>, fallback: T) => [...keys][0] ?? fallback;

/* ---------- Revenue ---------- */
const PERIODS = {
  week: { name: 'Week', now: [1420, 980, 1760, 1310, 2140, 2890, 1980], before: [1210, 1150, 1380, 1490, 1720, 2380, 2210], labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], change: 8.2, orders: 312, basket: 40 },
  month: { name: 'Month', now: [8200, 9100, 8700, 10400, 11200, 10800, 12900, 12480], before: [7900, 8300, 9000, 9200, 9900, 10900, 11300, 11800], labels: ['Week 45', 'Week 46', 'Week 47', 'Week 48', 'Week 49', 'Week 50', 'Week 51', 'Week 52'], change: 12.4, orders: 2104, basket: 39.9 },
  year: { name: 'Year', now: [31, 29, 36, 41, 39, 47, 52, 49, 58, 61, 66, 84].map((v) => v * 1000), before: [28, 30, 31, 35, 40, 41, 44, 47, 49, 55, 62, 71].map((v) => v * 1000), labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], change: 11.3, orders: 14820, basket: 40.1 },
} as const;
type Period = keyof typeof PERIODS;
const [W, H, PAD] = [320, 120, 6];
/** A smooth line through the points; between two points it never leaves their range. */
function line(points: number[][]) {
  return points.reduce((d, [x, y], i) => {
    if (i === 0) return `M${x} ${y}`;
    const [px, py] = points[i - 1];
    const mid = (px + x) / 2;
    return `${d} C${mid} ${py} ${mid} ${y} ${x} ${y}`;
  }, '');
}
/** The point nearest to the pointer, by its place across the chart. */
function nearest(event: PointerEvent<HTMLElement>, count: number) {
  const box = event.currentTarget.getBoundingClientRect();
  return Math.min(count - 1, Math.max(0, Math.round(((event.clientX - box.left) / box.width) * (count - 1))));
}
export function RevenueCard() {
  const [period, setPeriod] = useState<Period>('week');
  const [at, setAt] = useState<number | null>(null);
  const data = PERIODS[period];
  const count = data.now.length;
  /** What a screen reader hears as the value: the chosen point, or the last one. */
  const shown = at ?? count - 1;
  const top = Math.max(...data.now, ...data.before) * 1.08;
  const place = (values: readonly number[]) => values.map((value, i) => [PAD + (i * (W - 2 * PAD)) / (values.length - 1), H - (value / top) * (H - PAD)]);
  const [now, before] = [place(data.now), place(data.before)];
  const total = data.now.reduce((sum, value) => sum + value, 0);
  const labels = data.labels.length > 8 ? data.labels.filter((_, i) => i % 3 === 0) : data.labels.length > 7 ? [data.labels[0], data.labels[data.labels.length - 1]] : data.labels;
  return (
    <Card title="Revenue" subtitle={at === null ? `This ${data.name.toLowerCase()}, all channels.` : data.labels[at]} headingLevel={2}>
      <Stack gap="content">
        <div className={c('ex-between')}>
          <span className={c('medo-text-display-md ex-figure')}>{euro(at === null ? total : data.now[at])}</span>
          {at === null ? (
            <Badge tone="success" icon={<TrendingUp />}>
              +{data.change}%
            </Badge>
          ) : (
            <span className="medo-text-body-sm medo-text-secondary">before: {euro(data.before[at])}</span>
          )}
        </div>
        <div className={c('ex-chart')} onPointerLeave={() => setAt(null)}>
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="ex-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" className={c('ex-chart__from')} />
                <stop offset="1" className={c('ex-chart__to')} />
              </linearGradient>
            </defs>
            {[0.25, 0.5, 0.75].map((y) => (
              <path key={y} className={c('ex-chart__grid')} d={`M0 ${H * y}H${W}`} />
            ))}
            <path className={c('ex-chart__area')} d={`${line(now)} L${W - PAD} ${H} L${PAD} ${H} Z`} />
            <path className={c('ex-chart__before')} d={line(before)} />
            <path className={c('ex-chart__now')} d={line(now)} />
            {at !== null && <path className={c('ex-chart__mark')} d={`M${now[at][0]} 0V${H}`} />}
          </svg>
          {at !== null && <i className={c('ex-chart__dot')} style={{ insetInlineStart: `${(now[at][0] / W) * 100}%`, insetBlockStart: `${(now[at][1] / H) * 100}%` }} />}
          {/* One control for all points, as a slider: a row of buttons is 12 stops for the keyboard and too narrow to hit. */}
          <div
            className={c('ex-chart__points')}
            role="slider"
            tabIndex={0}
            aria-label={`Revenue per ${period === 'week' ? 'day' : period === 'month' ? 'week' : 'month'}`}
            aria-valuemin={1}
            aria-valuemax={count}
            aria-valuenow={shown + 1}
            aria-valuetext={`${data.labels[shown]}, ${euro(data.now[shown])}`}
            onPointerMove={(event) => setAt(nearest(event, count))}
            onPointerDown={(event) => setAt(nearest(event, count))}
            onFocus={() => setAt((value) => value ?? count - 1)}
            onBlur={() => setAt(null)}
            onKeyDown={(event) => {
              const to = { ArrowLeft: shown - 1, ArrowDown: shown - 1, ArrowRight: shown + 1, ArrowUp: shown + 1, Home: 0, End: count - 1 }[event.key];
              if (to === undefined) return;
              event.preventDefault();
              setAt(Math.min(count - 1, Math.max(0, to)));
            }}
          />
        </div>
        <div className={c('ex-between medo-text-caption medo-text-secondary')} aria-hidden="true">
          {labels.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
        <p className={c('ex-legend medo-text-caption medo-text-secondary')}>
          <span data-line="now">This {data.name.toLowerCase()}</span>
          <span data-line="before">The {data.name.toLowerCase()} before</span>
        </p>
        <ToggleButtonGroup
          aria-label="Period"
          variant="segmented"
          selectionMode="single"
          fullWidth
          disallowEmptySelection
          selectedKeys={[period]}
          onSelectionChange={(keys) => {
            setAt(null);
            setPeriod(first(keys, period) as Period);
          }}
        >
          {Object.entries(PERIODS).map(([id, { name }]) => (
            <ToggleButton key={id} id={id}>
              {name}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
        <div className={c('ex-pair')}>
          <Stat variant="filled" size="sm" label="Orders" value={data.orders} />
          <Stat variant="filled" size="sm" label="Average order" value={data.basket} formatOptions={{ style: 'currency', currency: 'EUR' }} />
        </div>
      </Stack>
    </Card>
  );
}

/* ---------- Your team ---------- */
const ROLES = ['Admin', 'Editor', 'Viewer'] as const;
interface Member {
  name: string;
  email: string;
  role: (typeof ROLES)[number];
  status?: 'online' | 'away';
  invited?: boolean;
}
const TEAM: Member[] = [
  { name: 'Lea Meyer', email: 'lea@acme.io', role: 'Admin', status: 'online' },
  { name: 'Sam Klein', email: 'sam@acme.io', role: 'Editor', status: 'online' },
  { name: 'Jonas Becker', email: 'jonas@acme.io', role: 'Viewer', status: 'away' },
  { name: 'Mara Lind', email: 'mara@acme.io', role: 'Viewer', invited: true },
];
export function TeamCard() {
  const [team, setTeam] = useState(TEAM);
  const [email, setEmail] = useState('');
  const change = (member: Member, next: Partial<Member> | null) => setTeam(team.flatMap((m) => (m === member ? (next ? [{ ...m, ...next }] : []) : [m])));
  return (
    <Card title="Your team" subtitle={`${team.length} of 5 seats used.`} headingLevel={2}>
      <Stack gap="content">
        <form
          className={c('ex-inline')}
          onSubmit={(event) => {
            event.preventDefault();
            if (!email.includes('@') || team.length >= 5) return;
            const name = email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
            setTeam([...team, { name, email, role: 'Viewer', invited: true }]);
            toast(`Invitation sent to ${email}`);
            setEmail('');
          }}
        >
          <TextField aria-label="Email address" placeholder="name@acme.io" type="email" leadingIcon={<Mail />} value={email} onChange={setEmail} />
          <Button variant="secondary" type="submit" isDisabled={team.length >= 5}>
            Invite
          </Button>
        </form>
        <ListView aria-label="Team members" variant="plain">
          {team.map((member) => (
            <ListRow
              key={member.email}
              id={member.email}
              title={member.name}
              description={member.email}
              leading={<Avatar name={member.name} status={member.status} decorative />}
              meta={
                member.invited ? (
                  <Badge size="sm" tone="info">
                    Invited
                  </Badge>
                ) : (
                  member.role
                )
              }
              trailing={
                <MenuTrigger>
                  <MenuButton aria-label={`More actions for ${member.name}`} size="sm" />
                  <Menu
                    title={member.name}
                    onAction={(key) => {
                      if (key === 'remove') {
                        change(member, null);
                        toast(`${member.name} removed`, { action: { label: 'Undo', onAction: () => setTeam((now) => [...now, member]) } });
                      } else change(member, { role: key as Member['role'] });
                    }}
                  >
                    <MenuSection title="Role">
                      {ROLES.filter((role) => role !== member.role).map((role) => (
                        <MenuItem key={role} id={role} icon={<Pencil />}>
                          {`Make ${role.toLowerCase()}`}
                        </MenuItem>
                      ))}
                    </MenuSection>
                    <MenuSection aria-label="Danger">
                      <MenuItem id="remove" icon={<UserMinus />} variant="danger">
                        Remove from team
                      </MenuItem>
                    </MenuSection>
                  </Menu>
                </MenuTrigger>
              }
            />
          ))}
        </ListView>
      </Stack>
    </Card>
  );
}

/* ---------- New customer ---------- */
const COUNTRIES = { at: 'Austria', be: 'Belgium', dk: 'Denmark', fr: 'France', de: 'Germany', it: 'Italy', nl: 'Netherlands', es: 'Spain', ch: 'Switzerland' };
export function CustomerCard() {
  const [kind, setKind] = useState('private');
  const [name, setName] = useState('');
  const [round, setRound] = useState(0);
  return (
    <Card title="New customer" subtitle="Create a record." headingLevel={2}>
      <form
        key={round}
        className="medo-stack medo-gap-content"
        onSubmit={(event) => {
          event.preventDefault();
          toast(`${name.trim() || 'Customer'} created`);
          setName('');
          setRound(round + 1);
        }}
      >
        <ToggleButtonGroup aria-label="Type of customer" variant="segmented" selectionMode="single" fullWidth disallowEmptySelection selectedKeys={[kind]} onSelectionChange={(keys) => setKind(String(first(keys, kind)))}>
          <ToggleButton id="private">Private</ToggleButton>
          <ToggleButton id="company">Company</ToggleButton>
        </ToggleButtonGroup>
        {kind === 'private' ? (
          <div className={c('ex-pair')}>
            <TextField label="First name" value={name} onChange={setName} placeholder="Anna" />
            <TextField label="Last name" placeholder="Berger" />
          </div>
        ) : (
          <TextField label="Company" value={name} onChange={setName} placeholder="Berger and Sons" />
        )}
        <TextField label="Email" type="email" placeholder="anna@example.com" />
        <Combobox label="Country" defaultValue="de">
          {Object.entries(COUNTRIES).map(([id, country]) => (
            <Option key={id} id={id}>
              {country}
            </Option>
          ))}
        </Combobox>
        <Checkbox defaultSelected>Send a welcome email</Checkbox>
        <ButtonGroup context="content">
          <Button type="submit">Create customer</Button>
          <Button variant="ghost" onPress={() => setRound(round + 1)}>
            Cancel
          </Button>
        </ButtonGroup>
      </form>
    </Card>
  );
}

/* ---------- Settings ---------- */
export function SettingsCard() {
  const saved = () => toast('Settings saved');
  const [appearance, setAppearance] = useState<Theme>('system');
  return (
    <Card title="Settings" subtitle="Saved as you change them." headingLevel={2}>
      <Stack gap="content">
        {/* Its own value: the card shows the control, the page keeps its theme. */}
        <ThemeSwitch
          variant="select"
          label="Appearance"
          value={appearance}
          onChange={(theme) => {
            setAppearance(theme);
            saved();
          }}
        />
        <Select label="Language" defaultValue="en" leadingIcon={<Globe />} onChange={saved}>
          <Option id="en">English</Option>
          <Option id="de">German</Option>
          <Option id="fr">French</Option>
        </Select>
        <Divider isDecorative />
        <Switch labelPosition="start" description="When someone replies to you." defaultSelected onChange={saved}>
          Comments
        </Switch>
        <Switch labelPosition="start" description="One email for every release." onChange={saved}>
          Product news
        </Switch>
        <Switch labelPosition="start" description="Fewer movements in the interface." onChange={saved}>
          Reduce motion
        </Switch>
      </Stack>
    </Card>
  );
}

/* ---------- Recent orders ---------- */
type Status = 'Paid' | 'Open' | 'Shipped' | 'Returned';
const TONE: Record<Status, BadgeTone> = { Paid: 'success', Open: 'info', Shipped: 'neutral', Returned: 'warning' };
const CUSTOMERS = ['Lena Schmidt', 'Paul Wagner', 'Mia Becker', 'Noah Weber', 'Anna Keller', 'Jonas Bauer', 'Emma Fischer'];
const STATES: Status[] = ['Open', 'Paid', 'Shipped', 'Paid', 'Returned', 'Shipped', 'Paid'];
const ORDERS = Array.from({ length: 21 }, (_, i) => ({ id: String(1048 - i), customer: CUSTOMERS[(i * 3) % 7], status: STATES[(i * 5) % 7], total: 24 + ((i * 7919) % 2300) / 10 }));
const PER_PAGE = 7;
type Sort = NonNullable<TableProps['sortDescriptor']>;
export function OrdersCard() {
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState<Sort>({ column: 'id', direction: 'descending' });
  const [page, setPage] = useState(1);
  const all = useMemo(() => {
    const list = ORDERS.filter((order) => filter === 'all' || order.status === filter).sort((a, b) => (sort.column === 'total' ? a.total - b.total : Number(a.id) - Number(b.id)));
    return sort.direction === 'descending' ? list.reverse() : list;
  }, [filter, sort]);
  const rows = all.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  return (
    <Card
      title="Recent orders"
      subtitle={`${all.length} orders, ${euro(all.reduce((sum, order) => sum + order.total, 0), 2)} in total.`}
      headingLevel={2}
      footer={<Pagination aria-label="Pages of orders" page={page} onChange={setPage} totalPages={Math.max(1, Math.ceil(all.length / PER_PAGE))} />}
      headerActions={
        <Button variant="secondary" size="sm" startIcon={<Download />} onPress={() => toast('orders.csv downloaded')}>
          Export
        </Button>
      }
    >
      <Stack gap="content">
        <TagGroup aria-label="Status" selectionMode="single" disallowEmptySelection selectedKeys={[filter]} onSelectionChange={(keys) => (setPage(1), setFilter(String(first(keys as Set<string>, filter))))}>
          <Tag id="all">All</Tag>
          <Tag id="Open">Open</Tag>
          <Tag id="Paid">Paid</Tag>
          <Tag id="Shipped">Shipped</Tag>
          <Tag id="Returned">Returned</Tag>
        </TagGroup>
        <Table aria-label="Recent orders" plain sortDescriptor={sort} onSortChange={(next) => (setPage(1), setSort(next))}>
          <TableHeader>
            <Column id="id" isRowHeader allowsSorting>
              Order
            </Column>
            <Column id="customer">Customer</Column>
            <Column id="status">Status</Column>
            <Column id="total" allowsSorting align="end">
              Total
            </Column>
          </TableHeader>
          <TableBody items={rows}>
            {(order) => (
              <Row id={order.id}>
                <Cell wrap={false}>#{order.id}</Cell>
                <Cell wrap={false}>
                  <Person name={order.customer} size="sm" />
                </Cell>
                <Cell>
                  <Badge tone={TONE[order.status]} size="sm" dot>
                    {order.status}
                  </Badge>
                </Cell>
                <Cell align="end" wrap={false}>
                  <span className={c('ex-figure')}>{euro(order.total, 2)}</span>
                </Cell>
              </Row>
            )}
          </TableBody>
        </Table>
      </Stack>
    </Card>
  );
}

/* ---------- Your cart ---------- */
const PRODUCTS = [
  { id: 'lamp', name: 'Desk lamp', text: 'Matte black', price: 59, icon: <LampDesk /> },
  { id: 'notebook', name: 'Notebook', text: 'Dotted, A5', price: 8.5, icon: <NotebookText /> },
  { id: 'headphones', name: 'Headphones', text: 'Wireless', price: 24.9, icon: <Headphones /> },
];
const FREE_FROM = 100;
const SHIPPING = 4.9;
const VAT = 19;
export function CartCard() {
  const [counts, setCounts] = useState<Record<string, number>>({ lamp: 1, notebook: 2, headphones: 0 });
  const items = PRODUCTS.filter((product) => counts[product.id] > 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * counts[item.id], 0);
  const isFree = subtotal >= FREE_FROM;
  const total = subtotal + (isFree ? 0 : SHIPPING);
  const count = items.reduce((sum, item) => sum + counts[item.id], 0);
  if (items.length === 0) {
    return (
      <Card title="Your cart" subtitle="No products." headingLevel={2}>
        <EmptyState type="first-use" size="inline" title="Your cart is empty" description="Products you add show up here." action={{ label: 'Put the products back', onPress: () => setCounts({ lamp: 1, notebook: 2, headphones: 0 }) }} />
      </Card>
    );
  }
  return (
    <Card
      title="Your cart"
      subtitle={`${count} ${count === 1 ? 'product' : 'products'}.`}
      headingLevel={2}
      footer={
        <Button className={c('ex-full')} endIcon={<ArrowRight />}>
          Go to checkout
        </Button>
      }
    >
      <Stack gap="content">
        <ListView aria-label="Products in your cart">
          {items.map((item) => (
            <ListRow
              key={item.id}
              id={item.id}
              title={item.name}
              description={item.text}
              leading={<ListRowIcon tone="brand">{item.icon}</ListRowIcon>}
              amount={euro(item.price * counts[item.id], 2)}
              controls={
                <>
                  <NumberField showButtons size="sm" aria-label={`Quantity of ${item.name}`} minValue={1} maxValue={10} value={counts[item.id]} onChange={(value) => value >= 1 && setCounts({ ...counts, [item.id]: value })} />
                  <IconButton
                    aria-label={`Remove ${item.name}`}
                    icon={<Trash2 />}
                    size="sm"
                    onPress={() => {
                      setCounts({ ...counts, [item.id]: 0 });
                      toast(`${item.name} removed`, { action: { label: 'Undo', onAction: () => setCounts((now) => ({ ...now, [item.id]: counts[item.id] })) } });
                    }}
                  />
                </>
              }
            />
          ))}
        </ListView>
        {counts.headphones === 0 && (
          <div className={c('ex-offer')}>
            <span className={c('ex-cart__picture ex-cart__picture--sm')} aria-hidden="true">
              <Headphones />
            </span>
            <span className={c('ex-cart__name')}>
              <span className="medo-text-label-md">Add headphones</span>
              <span className="medo-text-body-sm medo-text-secondary">{euro(24.9, 2)}, goes well with your lamp.</span>
            </span>
            <Button variant="secondary" size="sm" onPress={() => setCounts({ ...counts, headphones: 1 })}>
              Add
            </Button>
          </div>
        )}
        <ProgressBar
          size="sm"
          showValue={false}
          status={isFree ? 'success' : 'default'}
          value={Math.min(100, (subtotal / FREE_FROM) * 100)}
          label={isFree ? 'You get free shipping' : `${euro(FREE_FROM - subtotal, 2)} more for free shipping`}
        />
        <DescriptionList variant="sums">
          <DescriptionItem term="Subtotal">{euro(subtotal, 2)}</DescriptionItem>
          <DescriptionItem term="Shipping">{isFree ? 'Free' : euro(SHIPPING, 2)}</DescriptionItem>
          <DescriptionItem term="Total" note={`Includes ${VAT}% VAT: ${euro((total * VAT) / (100 + VAT), 2)}`} isTotal>
            {euro(total, 2)}
          </DescriptionItem>
        </DescriptionList>
      </Stack>
    </Card>
  );
}

/* ---------- Sign in on your phone ---------- */
// A drawing that looks like a code to scan: three corner marks and a pattern from a number. It leads nowhere.
const SIZE = 25;
const mark = (x: number, y: number, left: number, top: number) => {
  const [dx, dy] = [x - left, y - top];
  if (dx < 0 || dy < 0 || dx > 6 || dy > 6) return null;
  return dx === 0 || dy === 0 || dx === 6 || dy === 6 || (dx > 1 && dx < 5 && dy > 1 && dy < 5);
};
const quiet = (x: number, y: number) => (x < 8 && y < 8) || (x > SIZE - 9 && y < 8) || (x < 8 && y > SIZE - 9);
const cells = (seed: number) =>
  Array.from({ length: SIZE * SIZE }, (_, i) => [i % SIZE, Math.floor(i / SIZE)]).filter(
    ([x, y]) => mark(x, y, 0, 0) ?? mark(x, y, SIZE - 7, 0) ?? mark(x, y, 0, SIZE - 7) ?? (!quiet(x, y) && ((x * 7 + y * 13 + x * y * (3 + seed) + ((x ^ (y + seed)) % 3) + seed * 5) % 5 < 2)),
  );
const VALID = 120;
export function ScanCard() {
  const [seed, setSeed] = useState(0);
  const [left, setLeft] = useState(VALID);
  const [typing, setTyping] = useState(false);
  const [code, setCode] = useState('');
  const again = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (left === 0 || typing) return;
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [left, typing]);
  const fresh = () => {
    setSeed(seed + 1);
    setLeft(VALID);
  };
  const pattern = useMemo(() => cells(seed), [seed]);
  if (typing) {
    return (
      <Card title="Sign in on your phone" subtitle="Type the code the app shows." headingLevel={2}>
        <form
          className="medo-stack medo-gap-content"
          onSubmit={(event) => {
            event.preventDefault();
            if (code.length === 6) toast('Signed in on your phone');
          }}
        >
          <CodeField label="Code" description="6 digits, in the app under Settings." length={6} value={code} onChange={setCode} autoSubmit />
          <Button type="submit" className={c('ex-full')} isDisabled={code.length !== 6}>
            Sign in
          </Button>
          <Button variant="ghost" className={c('ex-full')} onPress={() => setTyping(false)}>
            Scan the code instead
          </Button>
        </form>
      </Card>
    );
  }
  return (
    <Card
      title="Sign in on your phone"
      subtitle="Scan the code with the app."
      headingLevel={2}
      footer={
        <Button variant="secondary" className={c('ex-full')} onPress={() => setTyping(true)}>
          Enter a code instead
        </Button>
      }
    >
      <Stack gap="content">
        <div className={c('ex-code')} data-expired={left === 0 || undefined} ref={again}>
          <svg viewBox={`-2 -2 ${SIZE + 4} ${SIZE + 4}`} role="img" aria-label="Code to scan">
            {pattern.map(([x, y]) => (
              <rect key={`${x}-${y}`} x={x} y={y} width="1.03" height="1.03" />
            ))}
          </svg>
          {left === 0 && (
            <Button variant="secondary" startIcon={<RefreshCw />} onPress={fresh}>
              Show a new code
            </Button>
          )}
        </div>
        <ProgressBar
          size="sm"
          showValue={false}
          status={left === 0 ? 'error' : 'default'}
          value={(left / VALID) * 100}
          label={left === 0 ? 'The code has expired' : `Valid for ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} min`}
        />
        <List type="number" size="sm">
          <ListItem>Open the app on your phone.</ListItem>
          <ListItem>Press Scan and point the camera here.</ListItem>
          <ListItem>Confirm that it is you.</ListItem>
        </List>
      </Stack>
    </Card>
  );
}

/* ---------- Book an appointment ---------- */
const TIMES = ['9:00', '10:30', '13:00', '15:30', '16:15'];
const DAY = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
export function BookingCard() {
  const [date, setDate] = useState(parseDate('2026-11-24'));
  const [time, setTime] = useState('10:30');
  const day = DAY.format(new Date(date.toString()));
  return (
    <Card title="Book an appointment" subtitle="Pick a date and a time." headingLevel={2}>
      <Stack gap="content">
        <Calendar aria-label="Date of the appointment" value={date} onChange={(value) => setDate(parseDate(value.toString().slice(0, 10)))} />
        <TagGroup aria-label="Time" selectionMode="single" disallowEmptySelection selectedKeys={[time]} onSelectionChange={(keys) => setTime(String(first(keys as Set<string>, time)))}>
          {TIMES.map((slot) => (
            <Tag key={slot} id={slot}>
              {slot}
            </Tag>
          ))}
        </TagGroup>
        <Button className={c('ex-full')} onPress={() => toast(`Booked for ${day}, ${time}`)}>
          Book {day}, {time}
        </Button>
      </Stack>
    </Card>
  );
}

/* ---------- Files ---------- */
const MB = 1_000_000;
const FILES = [
  { name: 'Q3-Report.pdf', text: 'PDF, 2.4 MB', icon: <FileText />, date: 'Today' },
  { name: 'Budget 2027.xlsx', text: 'Sheet, 310 kB', icon: <FileSpreadsheet />, date: 'Yesterday' },
  { name: 'Team photo.jpg', text: 'Image, 4.1 MB', icon: <FileImage />, date: 'Dec 12' },
];
function FileMenu({ name, onRemove }: { name: string; onRemove: () => void }) {
  return (
    <MenuTrigger>
      <MenuButton aria-label={`More actions for ${name}`} size="sm" />
      <Menu title={name} onAction={(key) => (key === 'delete' ? onRemove() : key === 'download' ? toast(`${name} downloaded`) : undefined)}>
        <MenuSection aria-label="Edit">
          <MenuItem id="rename" icon={<Pencil />} shortcut="F2">
            Rename
          </MenuItem>
          <MenuItem id="duplicate" icon={<Copy />} shortcut="Mod+D">
            Duplicate
          </MenuItem>
          <Submenu label="Move to…" icon={<FolderInput />}>
            <MenuItem id="reports" icon={<Folder />}>
              Reports
            </MenuItem>
            <MenuItem id="finance" icon={<Folder />}>
              Finance
            </MenuItem>
          </Submenu>
        </MenuSection>
        <MenuSection aria-label="Share">
          <MenuItem id="share" icon={<Share2 />}>
            Share…
          </MenuItem>
          <MenuItem id="download" icon={<Download />}>
            Download
          </MenuItem>
        </MenuSection>
        <MenuSection aria-label="Danger">
          <MenuItem id="delete" icon={<Trash2 />} variant="danger">
            Delete
          </MenuItem>
        </MenuSection>
      </Menu>
    </MenuTrigger>
  );
}
export function FilesCard() {
  const [files, setFiles] = useState(FILES);
  const [loaded, setLoaded] = useState(0.4 * MB);
  const size = 1.8 * MB;
  useEffect(() => {
    if (loaded >= size) return;
    const timer = setTimeout(() => setLoaded(Math.min(size, loaded + 0.2 * MB)), 700);
    return () => clearTimeout(timer);
  }, [loaded, size]);
  return (
    <Card
      title="Files"
      subtitle="Shared with your team."
      headingLevel={2}
      headerActions={
        <Button variant="secondary" size="sm" startIcon={<Upload />} onPress={() => setLoaded(0)}>
          Upload
        </Button>
      }
    >
      <Stack gap="content">
        <ListView aria-label="Files" variant="plain">
          {files.map((file) => (
            <ListRow
              key={file.name}
              id={file.name}
              title={file.name}
              description={file.text}
              leading={<ListRowIcon tone="brand">{file.icon}</ListRowIcon>}
              meta={file.date}
              trailing={
                <FileMenu
                  name={file.name}
                  onRemove={() => {
                    setFiles(files.filter((f) => f !== file));
                    toast(`${file.name} deleted`, { action: { label: 'Undo', onAction: () => setFiles(files) } });
                  }}
                />
              }
            />
          ))}
        </ListView>
        <FileItem
          file={{ id: 'handbook', name: 'Handbook.pdf', size, type: 'application/pdf', status: loaded >= size ? 'done' : 'uploading', loaded }}
          onCancel={() => setLoaded(size)}
          onRemove={() => setLoaded(0)}
        />
      </Stack>
    </Card>
  );
}

/* ---------- Today ---------- */
const TASKS = ['Review the design tokens', 'Write the release notes', 'Test with a screen reader', 'Plan the next sprint'];
export function TodayCard() {
  const [done, setDone] = useState([true, true, false, false]);
  const count = done.filter(Boolean).length;
  return (
    <Card
      title="Today"
      subtitle={`${count} of ${TASKS.length} tasks done.`}
      headingLevel={2}
      headerActions={
        count === TASKS.length ? (
          <Badge tone="success" size="sm">
            All done
          </Badge>
        ) : undefined
      }
    >
      <Stack gap="content">
        <ProgressBar size="sm" aria-label="Tasks done" showValue={false} status={count === TASKS.length ? 'success' : 'default'} value={(count / TASKS.length) * 100} />
        <Stack gap="inline">
          {TASKS.map((task, i) => (
            <Checkbox key={task} isSelected={done[i]} onChange={(value) => setDone(done.map((old, k) => (k === i ? value : old)))}>
              {task}
            </Checkbox>
          ))}
        </Stack>
      </Stack>
    </Card>
  );
}

/** A card of today's Home, with its own title. */
export function Plain({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <Card title={title} subtitle={subtitle} headingLevel={2}>
      {children}
    </Card>
  );
}

/** Where a package is on its way: a Badge for the state, the steps of the delivery and a link to follow it. */
export function PackageCard() {
  return (
    <Plain title="Your package" subtitle="Order #1042.">
      <Stack gap="content" align="start">
        <Badge tone="info" size="sm" dot>
          In transit
        </Badge>
        <Stepper current={2} layout="compact" aria-label="Delivery">
          <Step>Ordered</Step>
          <Step>Shipped</Step>
          <Step description="Arrives today, 2–4 pm">Out for delivery</Step>
          <Step>Delivered</Step>
        </Stepper>
        <Link href="#" variant="standalone" size="sm" arrow>
          Track package
        </Link>
      </Stack>
    </Plain>
  );
}
