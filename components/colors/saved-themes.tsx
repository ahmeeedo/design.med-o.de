/** The saved themes of /colors as tags: a press opens one again, its X deletes it, here and in Create. */
'use client';

import { ColorSwatch, Tag, TagGroup } from '@med-o/ui';
import type { SavedTheme } from './check';

export function SavedThemes({ themes, onOpen, onRemove }: { themes: SavedTheme[]; onOpen: (theme: SavedTheme) => void; onRemove: (name: string) => void }) {
  return (
    <TagGroup
      label="Saved themes"
      description="Choose one to open it again."
      onRemove={(keys) => [...keys].forEach((key) => onRemove(String(key)))}
      onAction={(key) => {
        const theme = themes.find((each) => each.name === key);
        if (theme) onOpen(theme);
      }}
    >
      {themes.map((theme) => (
        <Tag key={theme.name} id={theme.name} icon={<ColorSwatch color={theme.brand} size="xs" shape="circle" aria-hidden="true" />} textValue={theme.name}>
          {theme.name}
        </Tag>
      ))}
    </TagGroup>
  );
}
