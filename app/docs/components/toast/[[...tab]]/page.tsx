/**
 * Toast at /docs/components/toast and its tabs, from content/docs/components/toast/. One route per component page, so
 * a page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import { ToastExample, ToastPlayground, ToastSpecimen } from './playground';

const route = componentRoute('toast', { ToastExample, ToastSpecimen }, { playground: { stage: ToastPlayground } });

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
