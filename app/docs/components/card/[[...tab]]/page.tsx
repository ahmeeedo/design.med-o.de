/**
 * Card at /docs/components/card and its tabs, from content/docs/components/card/. One route per component page, so a
 * page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import { ChoiceSelect } from '../../../../../components/playground-select';
import { CardActions, CardAnatomy, CardExample, CardList, CardState } from './examples';
import { CardPlayground } from './playground';

const route = componentRoute('card', { CardActions, CardAnatomy, CardExample, CardList, CardState },
  {
    playground: {
      select: ChoiceSelect,
      stage: CardPlayground,
      // Title, subtitle and body are free text and stay in Storybook. Header actions are shown under Anatomy.
      controls: ['variant', 'density', 'media', 'layout', 'footer', 'href'],
    },
  },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
