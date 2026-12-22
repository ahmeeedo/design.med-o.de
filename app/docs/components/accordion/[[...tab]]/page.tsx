/**
 * Accordion at /docs/components/accordion and its tabs, from content/docs/components/accordion/. One route per
 * component page, so a page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import {
  AccordionAnatomy,
  AccordionDisabled,
  AccordionExpandAll,
  AccordionFaq,
  AccordionKeywords,
  AccordionQuestions,
  AccordionSettings,
  AccordionSizeSpec,
  AccordionSpacingSpec,
  AccordionSteps,
} from './examples';
import { AccordionPlayground } from './playground';

const route = componentRoute(
  'accordion',
  {
    AccordionAnatomy,
    AccordionSizeSpec,
    AccordionSpacingSpec,
    AccordionQuestions,
    AccordionKeywords,
    AccordionSettings,
    AccordionFaq,
    AccordionSteps,
    AccordionExpandAll,
    AccordionDisabled,
  },
  { playground: { stage: AccordionPlayground } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
