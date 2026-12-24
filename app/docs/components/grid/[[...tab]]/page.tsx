/**
 * Grid at /docs/components/grid and its tabs, from content/docs/components/grid/. One route per component page, so a
 * page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import { GridFigures, GridPageAreas, GridProjects, GridSection, GridSpec } from './examples';
import { GridPlayground } from './playground';

const route = componentRoute('grid', { GridSpec, GridProjects, GridFigures, GridPageAreas, GridSection }, { playground: { stage: GridPlayground } });

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
