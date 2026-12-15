import {
  ChevronLeft,
  ChevronRight,
  LayoutPanelLeft,
  LayoutPanelTop,
  PanelBottom,
  Plus,
  Trash2,
} from 'lucide-react';
import { useEffect, useRef } from 'react';
import { ActionButton } from '@/src/components/ui/ActionButton';
import { AppIcon } from '@/src/components/ui/AppIcon';
import { FolderGlyph } from '@/src/components/ui/FolderGlyph';
import {
  getAccentHex,
  type BarEdge,
  type PinnedWorkingFolder,
} from '@/src/registry/barRegistry';
import { APP_META } from '@/src/registry/appMeta';

export interface AnchorBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface FolderBarProps {
  folders: PinnedWorkingFolder[];
  activeFolderId: string | null;
  edge: BarEdge;
  compactLabels: boolean;
  stageRef: React.RefObject<HTMLDivElement | null>;
  onBarBoxChange: (box: AnchorBox) => void;
  onSelectFolder: (folder: PinnedWorkingFolder) => void;
  onAddFolderClick: () => void;
  onRemoveFolder: (id: string) => void;
  onMoveFolder: (id: string, delta: number) => void;
  onChangeEdge: (edge: BarEdge) => void;
  onToggleCompact: () => void;
}

export function FolderBar({
  folders,
  activeFolderId,
  edge,
  compactLabels,
  stageRef,
  onBarBoxChange,
  onSelectFolder,
  onAddFolderClick,
  onRemoveFolder,
  onMoveFolder,
  onChangeEdge,
  onToggleCompact,
}: FolderBarProps) {
  const barRef = useRef<HTMLDivElement | null>(null);
  const isVertical = edge === 'left';

  useEffect(() => {
    const measure = () => {
      const barEl = barRef.current;
      const stageEl = stageRef.current;
      if (!barEl || !stageEl) return;
      const bRect = barEl.getBoundingClientRect();
      const sRect = stageEl.getBoundingClientRect();
      onBarBoxChange({
        left: bRect.left - sRect.left,
        top: bRect.top - sRect.top,
        width: bRect.width,
        height: bRect.height,
      });
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (barRef.current) ro.observe(barRef.current);
    if (stageRef.current) ro.observe(stageRef.current);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [edge, compactLabels, folders.length, stageRef, onBarBoxChange]);

  const containerPositionClass =
    edge === 'top'
      ? 'top-4 left-4 right-4'
      : edge === 'bottom'
        ? 'bottom-4 left-4 right-4'
        : 'top-4 bottom-4 left-4 w-56';

  return (
    <div
      className={`absolute z-30 ${containerPositionClass} pointer-events-none flex ${
        isVertical ? 'flex-col justify-start' : 'justify-center'
      }`}
    >
      <div
        ref={barRef}
        className={`pointer-events-auto bg-[#141923]/92 backdrop-blur-md border border-white/10 rounded-xl shadow-2xl flex ${
          isVertical
            ? 'flex-col h-full p-2.5 gap-2.5'
            : 'items-center justify-between gap-3 px-3 py-1.5 w-full max-w-5xl'
        }`}
        role="toolbar"
        aria-label="Working folders productivity bar"
      >
        <div
          className={`flex items-center gap-2 shrink-0 ${
            isVertical
              ? 'justify-between pb-2 border-b border-white/10'
              : 'pr-2.5 border-r border-white/10'
          }`}
        >
          <div className="flex items-center gap-1.5">
            <AppIcon size={18} />
            <span className="font-display text-xs font-semibold text-[#f1f5f9] whitespace-nowrap">
              {APP_META.name}
            </span>
          </div>
          <span className="font-mono-tabular text-[11px] text-[#64748b] whitespace-nowrap">
            v{APP_META.version}
          </span>
        </div>

        <div
          className={`flex ${
            isVertical
              ? 'flex-col gap-1 flex-1 overflow-y-auto explorer-scroll'
              : 'items-center gap-1 flex-1 overflow-x-auto explorer-scroll'
          }`}
        >
          {folders.length === 0 ? (
            <span className="text-xs text-[#64748b] px-2 py-1">
              Pin a folder to start.
            </span>
          ) : (
            folders.map((folder, index) => {
              const isActive = activeFolderId === folder.id;
              const accentHex = getAccentHex(folder.accent);
              return (
                <div
                  key={folder.id}
                  className={`group relative flex items-center shrink-0 ${
                    isVertical ? 'w-full' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectFolder(folder)}
                    title={`${folder.label} · ${folder.path}`}
                    className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-left transition-settle transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#3b82f6] ${
                      isVertical ? 'w-full' : ''
                    } ${
                      isActive
                        ? 'bg-white/[0.1] text-[#f1f5f9]'
                        : 'bg-transparent hover:bg-white/[0.06] text-[#cbd5e1] hover:text-[#f1f5f9]'
                    }`}
                    style={{
                      boxShadow: isActive
                        ? `inset 0 -2px 0 0 ${accentHex}`
                        : undefined,
                    }}
                  >
                    <FolderGlyph
                      iconKey={folder.iconKey}
                      accent={folder.accent}
                      size="sm"
                    />
                    {(!compactLabels || isVertical) && (
                      <span className="text-xs font-medium max-w-[132px] truncate">
                        {folder.label}
                      </span>
                    )}
                  </button>

                  <div
                    className={`hidden group-hover:flex group-focus-within:flex items-center gap-0.5 bg-[#161b24] border border-white/15 rounded-md p-0.5 shadow-lg z-20 ${
                      isVertical
                        ? 'ml-auto shrink-0'
                        : 'absolute -top-7 left-1/2 -translate-x-1/2'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onMoveFolder(folder.id, -1);
                      }}
                      disabled={index === 0}
                      aria-label={`Move ${folder.label} earlier`}
                      className="p-1 rounded text-[#94a3b8] hover:text-[#f1f5f9] disabled:opacity-30 cursor-pointer"
                    >
                      <ChevronLeft className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onMoveFolder(folder.id, 1);
                      }}
                      disabled={index === folders.length - 1}
                      aria-label={`Move ${folder.label} later`}
                      className="p-1 rounded text-[#94a3b8] hover:text-[#f1f5f9] disabled:opacity-30 cursor-pointer"
                    >
                      <ChevronRight className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveFolder(folder.id);
                      }}
                      aria-label={`Unpin ${folder.label}`}
                      className="p-1 rounded text-[#94a3b8] hover:text-[#fca5a5] cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div
          className={`flex items-center gap-1.5 shrink-0 ${
            isVertical
              ? 'flex-col items-stretch pt-2 border-t border-white/10'
              : 'pl-2.5 border-l border-white/10'
          }`}
        >
          <div className="flex items-center justify-between gap-0.5 bg-[#0e121a] border border-white/10 rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => onChangeEdge('top')}
              title="Dock bar at top"
              aria-label="Dock bar at top"
              className={`p-1.5 rounded-md cursor-pointer transition-colors ${
                edge === 'top'
                  ? 'bg-[#252e3d] text-[#f1f5f9]'
                  : 'text-[#64748b] hover:text-[#cbd5e1]'
              }`}
            >
              <LayoutPanelTop className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onChangeEdge('bottom')}
              title="Dock bar at bottom"
              aria-label="Dock bar at bottom"
              className={`p-1.5 rounded-md cursor-pointer transition-colors ${
                edge === 'bottom'
                  ? 'bg-[#252e3d] text-[#f1f5f9]'
                  : 'text-[#64748b] hover:text-[#cbd5e1]'
              }`}
            >
              <PanelBottom className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onChangeEdge('left')}
              title="Dock bar on left edge"
              aria-label="Dock bar on left edge"
              className={`p-1.5 rounded-md cursor-pointer transition-colors ${
                edge === 'left'
                  ? 'bg-[#252e3d] text-[#f1f5f9]'
                  : 'text-[#64748b] hover:text-[#cbd5e1]'
              }`}
            >
              <LayoutPanelLeft className="w-3.5 h-3.5" />
            </button>
          </div>

          {!isVertical && (
            <ActionButton
              variant="ghost"
              size="sm"
              onClick={onToggleCompact}
              title="Toggle folder names on bar"
            >
              {compactLabels ? 'Labels' : 'Icons'}
            </ActionButton>
          )}

          <ActionButton
            variant="primary"
            size="sm"
            onClick={onAddFolderClick}
          >
            <Plus className="w-3.5 h-3.5" />
            Add
          </ActionButton>
        </div>
      </div>
    </div>
  );
}
