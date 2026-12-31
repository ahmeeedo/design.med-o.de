/**
 * Statistics at /docs/components/statistics and its tabs, from content/docs/components/statistics/. One route per
 * component page, so a page ships only its own components: components/component-route.tsx. The page documents the
 * Stat and the parts that explain a number (Meter, Bar List, Category Bar, Tracker, Sparkline). The Playground has a
 * stage that brings label, number and change.
 */
import { BarList } from '@med-o/ui/bar-list';
import { CategoryBar } from '@med-o/ui/category-bar';
import { Meter } from '@med-o/ui/meter';
import { Stat } from '@med-o/ui/stat';
import { componentRoute } from '../../../../../components/component-route';
import { StatError, StatGroupExample, StatRows, StatSparklines, StatTile, StatTiles, StatTracker, StatWide } from './examples';
import { StatPlayground } from './playground';

const route = componentRoute('statistics', { BarList, CategoryBar, Meter, Stat, StatError, StatGroupExample, StatRows, StatSparklines, StatTile, StatTiles, StatTracker, StatWide },
  { playground: { stage: StatPlayground, controls: ['size', 'variant', 'trend', 'tone', 'order', 'layout', 'icon', 'isLoading'] } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
