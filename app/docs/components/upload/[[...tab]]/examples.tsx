/**
 * The examples of the Upload page. UploadField is controlled: it needs the list of files and the handlers that change
 * it, so every example lives here on the client. Nothing is uploaded: a timer moves the progress of each added file,
 * and the file itself never leaves the browser. Every example takes its own label and its own files, because a name
 * is unique on the page.
 */
'use client';

import { useEffect, useRef, useState } from 'react';
import { UploadField, type UploadFieldProps, type UploadFile } from '@med-o/ui/upload';

/** A file of an example. `held` keeps an upload where it is, so the uploading state stays visible. */
export type ExampleFile = UploadFile & { held?: boolean };

export const MB = 1_000_000;
export const NETWORK_ERROR = 'Upload interrupted. Check your connection and retry.';
export const DOCUMENT_TYPES = ['.pdf', '.jpg', '.jpeg', '.png'];
export const PHOTO_TYPES = ['image/jpeg', 'image/png'];
/** The drop zone of a field that takes only photos says so. */
export const PHOTO_TEXTS = { title: 'Drag and drop photos here' };

const PDF = 'application/pdf';
const JPG = 'image/jpeg';
const DAY = '/examples/landscape-day.jpg';
const NIGHT = '/examples/landscape-night.jpg';

/** A simulated upload takes 16 steps of 250 ms, about 4 s for every file. */
const STEP_MS = 250;
const STEPS = 16;

/**
 * The list of files of one example and its handlers. An added file starts at 0 and counts up on a timer until it is
 * done; Retry starts a failed file again. Images get a preview from the file in the browser.
 */
export function useSimulatedUploads(initial: ExampleFile[] = []) {
  const [files, setFiles] = useState(initial);
  const running = files.some((file) => file.status === 'uploading' && !file.held);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setFiles((all) =>
        all.map<ExampleFile>((file) => {
          if (file.status !== 'uploading' || file.held) return file;
          const loaded = Math.min(file.size, (file.loaded ?? 0) + file.size / STEPS);
          return loaded >= file.size ? { ...file, loaded, status: 'done' } : { ...file, loaded };
        }),
      );
    }, STEP_MS);
    return () => window.clearInterval(timer);
  }, [running]);

  // Previews made here are released when their file is removed or the example leaves the page.
  const previews = useRef(new Set<string>());
  useEffect(() => {
    const urls = previews.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  return {
    files,
    onAdd: (picked: File[]) => {
      const added = picked.map<ExampleFile>((file) => {
        const previewUrl = file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined;
        if (previewUrl) previews.current.add(previewUrl);
        return { id: crypto.randomUUID(), name: file.name, size: file.size, type: file.type, status: 'uploading', loaded: 0, previewUrl };
      });
      setFiles((all) => [...all, ...added]);
    },
    onRemove: (id: string) => {
      const url = files.find((file) => file.id === id)?.previewUrl;
      if (url && previews.current.delete(url)) URL.revokeObjectURL(url);
      setFiles((all) => all.filter((file) => file.id !== id));
    },
    onRetry: (id: string) =>
      setFiles((all) => all.map<ExampleFile>((file) => (file.id === id ? { ...file, status: 'uploading', loaded: 0, error: undefined, held: false } : file))),
  };
}

/** The files the examples start with: the documents and photos of one building project. */
const FILES = {
  none: [],
  anatomy: [
    { id: 'offer', name: 'Offer_2026-114.pdf', size: 0.86 * MB, type: PDF, status: 'done' },
    { id: 'facade', name: 'Facade_east-side.jpg', size: 2.9 * MB, type: JPG, status: 'done', previewUrl: DAY },
    { id: 'floor-plan', name: 'Floor-plan_level-2.pdf', size: 2.4 * MB, type: PDF, status: 'uploading', loaded: 1.6 * MB, held: true },
  ],
  errorSentence: [{ id: 'contract', name: 'Contract_signed.pdf', size: 1.2 * MB, type: PDF, status: 'error', error: NETWORK_ERROR }],
  errorCode: [{ id: 'countersigned', name: 'Offer_countersigned.pdf', size: 1.4 * MB, type: PDF, status: 'error', error: 'Error 503' }],
  planning: [{ id: 'analysis', name: 'Structural-analysis_rev-B.pdf', size: 5.6 * MB, type: PDF, status: 'done' }],
  two: [
    { id: 'front', name: 'Site-plan_front.jpg', size: 1.8 * MB, type: JPG, status: 'done', previewUrl: DAY },
    { id: 'back', name: 'Site-plan_back.jpg', size: 1.6 * MB, type: JPG, status: 'done', previewUrl: NIGHT },
  ],
  photos: [
    { id: 'morning', name: 'North-slope_morning.jpg', size: 3.4 * MB, type: JPG, status: 'done', previewUrl: DAY },
    { id: 'night', name: 'North-slope_night.jpg', size: 2.8 * MB, type: JPG, status: 'done', previewUrl: NIGHT },
    { id: 'road', name: 'Access-road_drone.jpg', size: 3.1 * MB, type: JPG, status: 'uploading', loaded: 2 * MB, previewUrl: DAY, held: true },
    { id: 'excavation', name: 'Excavation_week-12.jpg', size: 3 * MB, type: JPG, status: 'error', error: 'Connection lost. Try again.', previewUrl: NIGHT },
  ],
  states: [
    { id: 'quantities', name: 'Bill-of-quantities_v4.pdf', size: 2.4 * MB, type: PDF, status: 'uploading', loaded: 1.6 * MB, held: true },
    { id: 'letter', name: 'Tender-letter_Hillside-residences_signed-by-both-parties_2026-11.pdf', size: 1.1 * MB, type: PDF, status: 'done' },
    { id: 'schedule', name: 'Schedule_draft.pdf', size: 1.9 * MB, type: PDF, status: 'error', error: NETWORK_ERROR },
    {
      id: 'survey',
      name: 'Ground-survey_complete.pdf',
      size: 14 * MB,
      type: PDF,
      status: 'error',
      error: 'File is 14 MB – max. 10 MB allowed',
      canRetry: false,
    },
  ],
} satisfies Record<string, ExampleFile[]>;

/** The width a form or a card gives the field in a product. It shrinks with the frame. */
const PANEL = {
  flexBasis: 'var(--medo-size-width-5xl)',
  minInlineSize: 0,
} as const;

/**
 * One Upload field with simulated uploads: `<UploadExample label="Attachments" layout="compact" />`. `files` names
 * the files it starts with. A grid takes photos only; everything else takes PDF, JPG and PNG up to 10 MB. The error
 * message of a required field goes away as soon as there is a file, any other stays.
 */
export function UploadExample({
  label,
  files = 'none',
  errorMessage,
  ...props
}: { label: string; files?: keyof typeof FILES } & Pick<
  UploadFieldProps,
  'layout' | 'acceptedFileTypes' | 'typesLabel' | 'maxFiles' | 'hint' | 'errorMessage' | 'isRequired' | 'isDisabled'
>) {
  const uploads = useSimulatedUploads(FILES[files]);
  const photos = props.layout === 'grid';
  return (
    <div style={PANEL}>
      <UploadField
        acceptedFileTypes={photos ? PHOTO_TYPES : DOCUMENT_TYPES}
        typesLabel={photos ? 'JPG or PNG' : 'PDF, JPG or PNG'}
        maxSize={10 * MB}
        texts={photos ? PHOTO_TEXTS : undefined}
        {...props}
        label={label}
        errorMessage={props.isRequired && uploads.files.length ? undefined : errorMessage}
        {...uploads}
      />
    </div>
  );
}
