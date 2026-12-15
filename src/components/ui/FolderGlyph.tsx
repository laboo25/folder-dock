import { BookOpen, Briefcase, Code2, Folder, Palette } from 'lucide-react';
import { getAccentHex, type FolderAccent, type PinnedWorkingFolder } from '@/src/registry/barRegistry';

interface FolderGlyphProps {
  iconKey: PinnedWorkingFolder['iconKey'];
  accent: FolderAccent;
  size?: 'sm' | 'md';
}

export function FolderGlyph({ iconKey, accent, size = 'md' }: FolderGlyphProps) {
  const color = getAccentHex(accent);
  const boxSize = size === 'sm' ? 'w-6 h-6 rounded-md' : 'w-7 h-7 rounded-lg';
  const iconSize = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';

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
      className={`inline-flex items-center justify-center shrink-0 ${boxSize}`}
      style={{
        backgroundColor: `${color}1f`,
        border: `1px solid ${color}40`,
        color,
      }}
      aria-hidden="true"
    >
      <Icon className={iconSize} />
    </span>
  );
}
