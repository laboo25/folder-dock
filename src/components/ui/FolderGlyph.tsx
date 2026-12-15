import { BookOpen, Briefcase, Code2, Folder, Palette } from 'lucide-react';
import { getAccentHex, type FolderAccent, type PinnedWorkingFolder } from '@/src/registry/barRegistry';

interface FolderGlyphProps {
  iconKey: PinnedWorkingFolder['iconKey'];
  accent: FolderAccent;
  size?: 'sm' | 'md';
}

export function FolderGlyph({ iconKey, accent, size = 'md' }: FolderGlyphProps) {
  const color = getAccentHex(accent);
  const iconSize = size === 'sm' ? 'w-4 h-4' : 'w-[18px] h-[18px]';

  const Icon =
    iconKey === 'code'
      ? Code2
      : iconKey === 'briefcase'
        ? Briefcase
        : iconKey === 'palette'
          ? Palette
          : iconKey === 'book'
            ? BookOpen
            : Folder;

  return (
    <span
      className="inline-flex items-center justify-center shrink-0"
      style={{ color }}
      aria-hidden="true"
    >
      <Icon className={iconSize} strokeWidth={2} />
    </span>
  );
}
