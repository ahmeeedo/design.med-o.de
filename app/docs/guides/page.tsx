/** The overview of the guides at /docs/guides (components/area-route.tsx). */
import { areaRoute } from '../../../components/area-route';

const route = areaRoute('guides');

export const generateMetadata = route.generateMetadata;
export default route.Page;
