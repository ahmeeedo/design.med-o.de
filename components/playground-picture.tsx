/**
 * The open overlay on the stage of a Playground whose component is a trigger (Dialog, Menu, Toast …): a picture that
 * follows the settings, above the live trigger. All pictures of a page are drawn before the build
 * (scripts/overlay-pictures.mjs). The page holds the one for the default settings; the first change of a setting loads
 * the rest, a few kilobytes. Until they are there, and if they never come, the last picture stays.
 */
'use client';

import { useEffect, useState } from 'react';
import { ComponentPicture } from './component-picture';
import styles from './playground.module.css';

export interface OverlayPictures {
  /** The page, for the file with all pictures. */
  page: string;
  /** The controls that change the look, in the order of the keys. */
  look: string[];
  /** The picture for the default settings. */
  first: string;
}

type File = { keys: Record<string, number>; html: string[] };

export function PlaygroundPicture({ pictures, values, isDefault }: { pictures: OverlayPictures; values: Record<string, string | boolean>; isDefault: boolean }) {
  const [file, setFile] = useState<File>();
  const isNeeded = !isDefault && !file && pictures.look.length > 0;

  useEffect(() => {
    if (!isNeeded) return;
    const controller = new AbortController();
    fetch(`/playground-pictures/${pictures.page}.json`, { signal: controller.signal })
      .then((response) => (response.ok ? (response.json() as Promise<File>) : undefined))
      .then(setFile, () => {});
    return () => controller.abort();
  }, [isNeeded, pictures.page]);

  const index = file?.keys[pictures.look.map((name) => String(values[name])).join(',')];
  return (
    <div className={styles.picture}>
      <ComponentPicture html={(isDefault || index === undefined ? undefined : file?.html[index]) ?? pictures.first} size="md" />
    </div>
  );
}
