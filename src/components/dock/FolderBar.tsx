import {
  ChevronLeft,
  ChevronRight,
  Grid2x2,
  GripVertical,
  Minus,
  PanelBottom,
  PanelLeft,
  PanelTop,
  Plus,
  Trash2,
  Type,
} from 'lucide-react';
import { useEffect, useRef } from 'react';
import { ActionButton } from '@/src/components/ui/ActionButton';
import { FolderGlyph } from '@/src/components/ui/FolderGlyph';
import {
  getAccentHex,
  type BarEdge,
  type PinnedWorkingFolder,
} from '@/src/registry/barRegistry';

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
  onHideToTray: () => void;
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
  onHideToTray,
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
  }, [edge, compactLabels, activeFolderId, folders.length, stageRef, onBarBoxChange]);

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
        className={`pointer-events-auto dock-surface backdrop-blur-xl rounded-2xl flex ${
          isVertical
            ? 'flex-col h-full p-2.5 gap-2'
            : `items-center justify-between gap-2.5 px-3 py-2 w-fit max-w-5xl ${
                activeFolderId ? 'min-w-[600px]' : 'min-w-[410px]'
              }`
        }`}
        role="toolbar"
        aria-label="Working folders productivity bar"
      >
        <div
          className={`flex items-center shrink-0 ${
            isVertical
              ? 'justify-between h-8 pb-2 border-b border-white/[0.08]'
              : 'h-8 pr-1.5 border-r border-white/[0.08]'
          }`}
        >
          <span
            className="text-[#6c7d96] hover:text-[#cbd5e1] cursor-grab select-none inline-flex items-center justify-center h-6 w-5 transition-colors"
            title="Drag dock"
          >
            <GripVertical className="w-3.5 h-3.5" strokeWidth={1.8} />
          </span>
          {isVertical && (
            <button
              type="button"
              onClick={onHideToTray}
              title="Hide dock to system tray"
              aria-label="Hide dock to system tray"
              className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-[#94a3b8] hover:text-[#f1f5f9] hover:bg-white/[0.07] cursor-pointer transition-colors"
            >
              <Minus className="w-3.5 h-3.5" strokeWidth={1.9} />
            </button>
          )}
        </div>

        <div
          className={`flex ${
            isVertical
              ? 'flex-col gap-1 flex-1 overflow-y-auto explorer-scroll'
              : 'items-center gap-1.5 flex-1 overflow-x-auto explorer-scroll'
          }`}
        >
          {folders.length === 0 ? (
            <span className="text-xs text-[#6c7d96] px-2 py-1 whitespace-nowrap">
              Pin a folder to start.
            </span>
          ) : (
            folders.map((folder, index) => {
              const isActive = activeFolderId === folder.id;
              const accentHex = getAccentHex(folder.accent);
              return (
                <div
                  key={folder.id}
                  className={`group relative h-8 flex items-center rounded-lg transition-settle transition-colors shrink-0 ${
                    isVertical ? 'w-full justify-between' : ''
                  } ${
                    isActive
                      ? 'bg-white/[0.11] text-[#f8fafc] ring-1 ring-white/[0.15]'
                      : 'bg-white/[0.03] hover:bg-white/[0.07] text-[#cbd5e1] hover:text-[#f8fafc]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectFolder(folder)}
                    title={`${folder.label} · ${folder.path}`}
                    className={`h-full flex items-center gap-2 px-2 text-left cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#3b82f6] rounded-lg ${
                      isVertical ? 'flex-1 min-w-0' : ''
                    }`}
                  >
                    <FolderGlyph
                      iconKey={folder.iconKey}
                      accent={folder.accent}
                      size="sm"
                    />
                    {(!compactLabels || isVertical) && (
                      <span className="text-xs font-medium leading-none max-w-[132px] truncate pr-0.5">
                        {folder.label}
                      </span>
                    )}
                  </button>

                  {isActive && !isVertical && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-[2px] left-1/2 -translate-x-1/2 w-5 h-[2px] rounded-full"
                      style={{ backgroundColor: accentHex }}
                    />
                  )}

                  {/* Floating hover actions with opacity transition so hovering never shifts dock width */}
                  {(!compactLabels || isVertical) && (
                    <div
                      className="pointer-events-none group-hover:pointer-events-auto group-focus-within:pointer-events-auto opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 absolute right-0.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5 pl-4 pr-0.5 py-0.5 rounded-r-lg"
                      style={{
                        background:
                          'linear-gradient(90deg, rgba(22,28,39,0) 0%, rgba(22,28,39,0.94) 30%, rgba(22,28,39,0.98) 100%)',
                      }}
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onMoveFolder(folder.id, -1);
                        }}
                        disabled={index === 0}
                        aria-label={`Move ${folder.label} earlier`}
                        title="Move earlier"
                        className="h-6 w-5 inline-flex items-center justify-center rounded text-[#9fb0c6] hover:text-[#f8fafc] hover:bg-white/[0.1] disabled:opacity-25 cursor-pointer"
                      >
                        <ChevronLeft className="w-3 h-3" strokeWidth={2} />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onMoveFolder(folder.id, 1);
                        }}
                        disabled={index === folders.length - 1}
                        aria-label={`Move ${folder.label} later`}
                        title="Move later"
                        className="h-6 w-5 inline-flex items-center justify-center rounded text-[#9fb0c6] hover:text-[#f8fafc] hover:bg-white/[0.1] disabled:opacity-25 cursor-pointer"
                      >
                        <ChevronRight className="w-3 h-3" strokeWidth={2} />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveFolder(folder.id);
                        }}
                        aria-label={`Unpin ${folder.label}`}
                        title="Unpin folder"
                        className="h-6 w-5 inline-flex items-center justify-center rounded text-[#9fb0c6] hover:text-[#fca5a5] hover:bg-[#dc2626]/20 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" strokeWidth={1.9} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div
          className={`flex items-center gap-1.5 shrink-0 ${
            isVertical
              ? 'flex-col items-stretch pt-2 border-t border-white/[0.08]'
              : 'pl-2.5 border-l border-white/[0.08]'
          }`}
        >
          <div className="h-8 flex items-center justify-between gap-0.5 bg-[#0c1018] border border-white/10 rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => onChangeEdge('top')}
              title="Dock bar at top"
              aria-label="Dock bar at top"
              className={`h-7 w-7 inline-flex items-center justify-center rounded-md cursor-pointer transition-colors ${
                edge === 'top'
                  ? 'bg-[#273142] text-[#f1f5f9]'
                  : 'text-[#6c7d96] hover:text-[#cbd5e1]'
              }`}
            >
              <PanelTop className="w-3.5 h-3.5" strokeWidth={1.8} />
            </button>
            <button
              type="button"
              onClick={() => onChangeEdge('bottom')}
              title="Dock bar at bottom"
              aria-label="Dock bar at bottom"
              className={`h-7 w-7 inline-flex items-center justify-center rounded-md cursor-pointer transition-colors ${
                edge === 'bottom'
                  ? 'bg-[#273142] text-[#f1f5f9]'
                  : 'text-[#6c7d96] hover:text-[#cbd5e1]'
              }`}
            >
              <PanelBottom className="w-3.5 h-3.5" strokeWidth={1.8} />
            </button>
            <button
              type="button"
              onClick={() => onChangeEdge('left')}
              title="Dock bar on left edge"
              aria-label="Dock bar on left edge"
              className={`h-7 w-7 inline-flex items-center justify-center rounded-md cursor-pointer transition-colors ${
                edge === 'left'
                  ? 'bg-[#273142] text-[#f1f5f9]'
                  : 'text-[#6c7d96] hover:text-[#cbd5e1]'
              }`}
            >
              <PanelLeft className="w-3.5 h-3.5" strokeWidth={1.8} />
            </button>
          </div>

          {!isVertical && (
            <button
              type="button"
              onClick={onToggleCompact}
              title={compactLabels ? 'Show folder names on bar' : 'Compact icons only'}
              aria-label={compactLabels ? 'Show folder labels' : 'Switch to icon-only mode'}
              className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-[#94a3b8] hover:text-[#f1f5f9] hover:bg-white/[0.06] cursor-pointer transition-colors"
            >
              {compactLabels ? (
                <Type className="w-3.5 h-3.5" strokeWidth={1.8} />
              ) : (
                <Grid2x2 className="w-3.5 h-3.5" strokeWidth={1.8} />
              )}
            </button>
          )}

          <ActionButton
            variant="primary"
            size="sm"
            onClick={onAddFolderClick}
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2.2} />
            Add
          </ActionButton>

          {!isVertical && (
            <button
              type="button"
              onClick={onHideToTray}
              title="Hide dock to system tray"
              aria-label="Hide dock to system tray"
              className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-[#94a3b8] hover:text-[#f1f5f9] hover:bg-white/[0.06] cursor-pointer transition-colors"
            >
              <Minus className="w-3.5 h-3.5" strokeWidth={1.9} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
