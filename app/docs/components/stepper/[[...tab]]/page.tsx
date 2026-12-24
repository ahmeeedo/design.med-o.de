/**
 * Stepper at /docs/components/stepper and its tabs, from content/docs/components/stepper/. One route per component
 * page, so a page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import { StepperExample, StepperSpec } from './examples';
import { StepperPlayground } from './playground';

const route = componentRoute('stepper', { StepperExample, StepperSpec },
  { playground: { stage: StepperPlayground, controls: ['layout', 'descriptions'] } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
