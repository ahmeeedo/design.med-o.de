/**
 * Button at /docs/components/button and its tabs, from content/docs/components/button/. One route per component page,
 * so a page ships only its own components: components/component-route.tsx.
 */
import { Button } from '@med-o/ui/button';
import { componentRoute } from '../../../../../components/component-route';
import { ChoiceSelect } from '../../../../../components/playground-select';
import {
  ButtonAnatomy,
  ButtonContent,
  ButtonFooter,
  ButtonFullWidth,
  ButtonGapSpec,
  ButtonHeader,
  ButtonIcons,
  ButtonSizeSpec,
  ButtonStructureSpec,
} from './examples';

const route = componentRoute(
  'button',
  {
    Button,
    ButtonAnatomy,
    ButtonSizeSpec,
    ButtonGapSpec,
    ButtonStructureSpec,
    ButtonIcons,
    ButtonFullWidth,
    ButtonFooter,
    ButtonHeader,
    ButtonContent,
  },
  { playground: { select: ChoiceSelect } },
);

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
