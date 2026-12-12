/**
 * The Upload on its docs page: the Playground stage. UploadField is controlled, so the stage holds the files and
 * simulates their upload in the browser (examples.tsx) – nothing is sent anywhere. The Playground passes the control
 * values by name (`layout`, `isRequired`, `isDisabled`). A grid takes photos only, so it starts with its own files.
 */
'use client';

import { UploadField, type UploadFieldProps } from '@med-o/ui/upload';
import { DOCUMENT_TYPES, MB, NETWORK_ERROR, PHOTO_TEXTS, PHOTO_TYPES, useSimulatedUploads, type ExampleFile } from './examples';

type Layout = NonNullable<UploadFieldProps['layout']>;

const PDF = 'application/pdf';
const JPG = 'image/jpeg';

/** The documents of a building project: two done, one on its way and one that failed and can be tried again. */
const DOCUMENTS: ExampleFile[] = [
  { id: 'permit', name: 'Building-permit_2026.pdf', size: 1.8 * MB, type: PDF, status: 'done' },
  { id: 'entrance', name: 'Site-photo_entrance.jpg', size: 3.1 * MB, type: JPG, status: 'done', previewUrl: '/examples/landscape-day.jpg' },
  { id: 'plan', name: 'Site-plan_north-wing.pdf', size: 4.2 * MB, type: PDF, status: 'uploading', loaded: 0.6 * MB },
  { id: 'soil', name: 'Soil-report_scan.pdf', size: 3.2 * MB, type: PDF, status: 'error', error: NETWORK_ERROR },
];

const PHOTOS: ExampleFile[] = [
  { id: 'morning', name: 'Hillside_morning.jpg', size: 3.1 * MB, type: JPG, status: 'uploading', loaded: 0.8 * MB, previewUrl: '/examples/landscape-day.jpg' },
  { id: 'dusk', name: 'Hillside_dusk.jpg', size: 2.8 * MB, type: JPG, status: 'done', previewUrl: '/examples/landscape-night.jpg' },
];

function Field({ photos, ...props }: { photos: boolean } & Pick<UploadFieldProps, 'layout' | 'isRequired' | 'isDisabled'>) {
  const uploads = useSimulatedUploads(photos ? PHOTOS : DOCUMENTS);
  return (
    <UploadField
      label={photos ? 'Site photos' : 'Documents and photos'}
      acceptedFileTypes={photos ? PHOTO_TYPES : DOCUMENT_TYPES}
      typesLabel={photos ? 'JPG or PNG' : 'PDF, JPG or PNG'}
      texts={photos ? PHOTO_TEXTS : undefined}
      maxSize={10 * MB}
      maxFiles={5}
      {...props}
      {...uploads}
    />
  );
}

/** One field in the chosen layout, at most 5 files of 10 MB. The File trigger is as wide as a form field. */
export function UploadPlayground({ layout = 'auto', isRequired = false, isDisabled = false }: { layout?: Layout; isRequired?: boolean; isDisabled?: boolean }) {
  const photos = layout === 'grid';
  return (
    <div style={{ flex: 'auto', minInlineSize: 0, maxInlineSize: layout === 'compact' ? 'var(--medo-size-width-xl)' : 'var(--medo-size-width-5xl)' }}>
      <Field key={photos ? 'photos' : 'documents'} photos={photos} layout={layout} isRequired={isRequired} isDisabled={isDisabled} />
    </div>
  );
}
