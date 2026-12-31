/**
 * Person at /docs/components/person and its tabs, from content/docs/components/person/. One route per component
 * page, so a page ships only its own components: components/component-route.tsx. A Person needs a name, which is a
 * text control and stays in Storybook, so the Playground has a stage that brings one.
 */
import { Person } from '@med-o/ui/person';
import { componentRoute } from '../../../../../components/component-route';
import { PersonCrowded, PersonNarrow, PersonSizes } from './examples';
import { PersonPlayground } from './playground';

const route = componentRoute('person', { Person, PersonCrowded, PersonNarrow, PersonSizes }, { playground: { stage: PersonPlayground } });

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
