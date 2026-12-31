/**
 * Note at /docs/components/note and its tabs, from content/docs/components/note/. One route per component page, so a
 * page ships only its own components: components/component-route.tsx. The Playground has a stage, so every kind
 * shows a sentence it stands for; the one example with a list lives in examples.tsx.
 */
import { Note } from '@med-o/ui/note';
import { componentRoute } from '../../../../../components/component-route';
import { NoteWithList } from './examples';
import { NotePlayground } from './playground';

const route = componentRoute('note', { Note, NoteWithList }, { playground: { stage: NotePlayground, controls: ['kind', 'hideTitle'] } });

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
