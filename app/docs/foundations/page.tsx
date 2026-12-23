/** The overview of the foundations at /docs/foundations (components/area-route.tsx). */
import { areaRoute } from '../../../components/area-route';

const route = areaRoute('foundations');

export const generateMetadata = route.generateMetadata;
export default route.Page;
