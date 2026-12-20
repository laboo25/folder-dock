import { FolderOpen } from 'lucide-react';
import { useState } from 'react';
import { ActionButton } from '@/src/components/ui/ActionButton';
import { FolderGlyph } from '@/src/components/ui/FolderGlyph';
import { ModalShell } from '@/src/components/ui/ModalShell';
import {
  getAccentHex,
  type FolderAccent,
  type PinnedWorkingFolder,
} from '@/src/registry/barRegistry';
import type { VirtualFsNode } from '@/src/registry/virtualFs';

interface AddFolderModalProps {
  open: boolean;
  onClose: () => void;
  onAddFolder: (
    folder: Omit<PinnedWorkingFolder, 'id'>,
    seededChildren?: VirtualFsNode[],
  ) => void;
}

const ACCENTS: { id: FolderAccent; label: string }[] = [
  { id: 'cobalt', label: 'Cobalt' },
  { id: 'emerald', label: 'Emerald' },
  { id: 'amber', label: 'Amber' },
  { id: 'crimson', label: 'Crimson' },
];

const ICONS: { id: PinnedWorkingFolder['iconKey']; label: string }[] = [
  { id: 'code', label: 'Code' },
  { id: 'briefcase', label: 'Work' },
  { id: 'palette', label: 'Studio' },
  { id: 'book', label: 'Docs' },
  { id: 'folder', label: 'Folder' },
];

const QUICK_PRESETS = [
  { label: 'client-portal', path: '~/Work/client-portal', iconKey: 'briefcase' as const, accent: 'cobalt' as const },
  { label: 'rust-crates', path: '~/Projects/rust-crates', iconKey: 'code' as const, accent: 'amber' as const },
  { label: 'invoices-2026', path: '~/Documents/invoices-2026', iconKey: 'book' as const, accent: 'emerald' as const },
];

export function AddFolderModal({ open, onClose, onAddFolder }: AddFolderModalProps) {
  const [label, setLabel] = useState('');
  const [path, setPath] = useState('~/Projects/my-workspace');
  const [accent, setAccent] = useState<FolderAccent>('cobalt');
  const [iconKey, setIconKey] = useState<PinnedWorkingFolder['iconKey']>('code');
  const [pickerError, setPickerError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPath = path.trim();
    if (!cleanPath) return;
    const cleanLabel =
      label.trim() || cleanPath.split('/').filter(Boolean).pop() || 'Folder';
    onAddFolder({
      label: cleanLabel,
      path: cleanPath,
      accent,
      iconKey,
    });
    setLabel('');
    setPath('~/Projects/my-workspace');
    setPickerError(null);
    onClose();
  };

  const handleBrowseLocal = async () => {
    setPickerError(null);
    const picker = (window as unknown as {
      showDirectoryPicker?: () => Promise<FileSystemDirectoryHandle>;
    }).showDirectoryPicker;

    if (!picker) {
      setPickerError('Local directory picker is unsupported in this browser frame; enter a path or select a preset below.');
      return;
    }

    try {
      const dirHandle = await picker();
      const basePath = `~/Local/${dirHandle.name}`;
      const children: VirtualFsNode[] = [];
      let count = 0;

      for await (const [entryName, handle] of (
        dirHandle as unknown as AsyncIterable<[string, FileSystemHandle]>
      )) {
        if (count >= 40) break;
        count += 1;
        if (handle.kind === 'directory') {
          children.push({
            id: `local-${Date.now()}-${count}`,
            name: entryName,
            path: `${basePath}/${entryName}`,
            type: 'folder',
            sizeBytes: 0,
            modifiedAt: 'Local',
            children: [],
          });
        } else {
          const file = await (handle as FileSystemFileHandle).getFile();
          let preview = 'Binary or large file.';
          if (file.size <= 64 * 1024) {
            try {
              preview = await file.text();
            } catch {
              preview = 'Unable to read text preview.';
            }
          }
          children.push({
            id: `local-${Date.now()}-${count}`,
            name: entryName,
            path: `${basePath}/${entryName}`,
            type: 'file',
            sizeBytes: file.size,
            modifiedAt: new Date(file.lastModified).toISOString().slice(0, 16).replace('T', ' '),
            extension: entryName.split('.').pop()?.toLowerCase(),
            content: preview,
          });
        }
      }

      onAddFolder(
        {
          label: dirHandle.name,
          path: basePath,
          accent,
          iconKey,
        },
        children,
      );
      onClose();
    } catch {
      // User cancelled picker
    }
  };

  return (
    <ModalShell
      open={open}
      title="Pin Working Folder to Bar"
      subtitle="Add a folder shortcut to open its relative explorer popup in one click."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#0c1018] border border-white/[0.08]">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#f8fafc]">Mount a real folder (Chromium)</p>
            <p className="text-[11px] text-[#6c7d96] mt-0.5">
              Reads local folder contents directly into the built-in explorer popup.
            </p>
          </div>
          <ActionButton variant="secondary" size="sm" onClick={handleBrowseLocal}>
            <FolderOpen className="w-3.5 h-3.5" strokeWidth={1.8} />
            Browse Disk
          </ActionButton>
        </div>

        {pickerError && (
          <p className="text-xs text-[#f59e0b]">{pickerError}</p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#cbd5e1] mb-1.5">
              Folder Label
            </label>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. mobile-app"
              className="w-full h-9 bg-[#0c1018] border border-white/10 rounded-lg px-3 text-xs text-[#f8fafc] placeholder:text-[#6c7d96] focus:outline-none focus:border-[#3b82f6]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#cbd5e1] mb-1.5">
              Folder Path
            </label>
            <input
              type="text"
              required
              value={path}
              onChange={(e) => setPath(e.target.value)}
              placeholder="~/Projects/mobile-app"
              className="w-full h-9 font-mono-tabular bg-[#0c1018] border border-white/10 rounded-lg px-3 text-xs text-[#f8fafc] placeholder:text-[#6c7d96] focus:outline-none focus:border-[#3b82f6]"
            />
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <span className="block text-xs font-medium text-[#cbd5e1] mb-1.5">
              Accent Color
            </span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {ACCENTS.map((item) => {
                const hex = getAccentHex(item.id);
                const selected = accent === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setAccent(item.id)}
                    className={`h-8 px-2.5 rounded-lg text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      selected
                        ? 'bg-[#273142] text-[#f8fafc]'
                        : 'bg-[#0c1018] text-[#9fb0c6] hover:text-[#f8fafc]'
                    }`}
                    style={{
                      border: `1px solid ${selected ? hex : 'rgba(255,255,255,0.08)'}`,
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: hex }}
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-[#cbd5e1] mb-1.5">
              Folder Icon
            </span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {ICONS.map((item) => {
                const selected = iconKey === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setIconKey(item.id)}
                    className={`h-8 px-2 rounded-lg text-xs inline-flex items-center gap-1.5 cursor-pointer border transition-colors ${
                      selected
                        ? 'bg-[#273142] text-[#f8fafc] border-[#3b82f6]'
                        : 'bg-[#0c1018] text-[#9fb0c6] border-white/[0.08] hover:text-[#f8fafc]'
                    }`}
                  >
                    <FolderGlyph iconKey={item.id} accent={accent} size="sm" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div>
          <span className="block text-xs font-medium text-[#9fb0c6] mb-1.5">
            Quick Workspace Presets
          </span>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_PRESETS.map((preset) => (
              <button
                key={preset.path}
                type="button"
                onClick={() => {
                  setLabel(preset.label);
                  setPath(preset.path);
                  setAccent(preset.accent);
                  setIconKey(preset.iconKey);
                }}
                className="h-8 px-2 rounded-lg bg-[#0c1018] border border-white/[0.08] hover:border-white/20 text-xs text-[#cbd5e1] hover:text-[#f8fafc] cursor-pointer transition-colors inline-flex items-center gap-1.5"
              >
                <FolderGlyph iconKey={preset.iconKey} accent={preset.accent} size="sm" />
                <span>{preset.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/[0.08]">
          <ActionButton variant="ghost" onClick={onClose}>
            Cancel
          </ActionButton>
          <ActionButton variant="primary" type="submit">
            Pin to Bar
          </ActionButton>
        </div>
      </form>
    </ModalShell>
  );
}
