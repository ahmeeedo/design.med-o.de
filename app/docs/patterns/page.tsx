/** The overview of the patterns at /docs/patterns (components/area-route.tsx). */
import { areaRoute } from '../../../components/area-route';

const route = areaRoute('patterns');

export const generateMetadata = route.generateMetadata;
export default route.Page;
