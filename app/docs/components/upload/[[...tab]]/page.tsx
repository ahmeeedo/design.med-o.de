/**
 * Upload at /docs/components/upload and its tabs, from content/docs/components/upload/. One route per component page,
 * so a page ships only its own components: components/component-route.tsx.
 */
import { componentRoute } from '../../../../../components/component-route';
import { UploadExample } from './examples';
import { UploadPlayground } from './playground';

const route = componentRoute('upload', { UploadExample }, { playground: { stage: UploadPlayground, controls: ['layout', 'isRequired', 'isDisabled'] } });

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
