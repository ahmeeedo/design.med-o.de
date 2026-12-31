/**
 * Choice Card at /docs/components/choice-card and its tabs, from content/docs/components/choice-card/. One route per
 * component page, so a page ships only its own components: components/component-route.tsx. A card needs its group,
 * so the examples and the Playground stage bring one.
 */
import { componentRoute } from '../../../../../components/component-route';
import { ChoiceAddOns, ChoiceDelivery, ChoicePlain, ChoicePlans, ChoiceRow, ChoiceState, ChoiceUneven } from './examples';
import { ChoiceCardPlayground } from './playground';

const route = componentRoute('choice-card', { ChoiceAddOns, ChoiceDelivery, ChoicePlain, ChoicePlans, ChoiceRow, ChoiceState, ChoiceUneven }, { playground: { stage: ChoiceCardPlayground, controls: ['showControl', 'isDisabled'] } });

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
