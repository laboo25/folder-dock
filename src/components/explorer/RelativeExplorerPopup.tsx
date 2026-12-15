import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Copy,
  FileCode2,
  FilePlus2,
  FileText,
  Folder,
  FolderPlus,
  LayoutGrid,
  List,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { AnchorBox } from '@/src/components/dock/FolderBar';
import { ActionButton } from '@/src/components/ui/ActionButton';
import { SearchField } from '@/src/components/ui/SearchField';
import {
  getAccentHex,
  type BarEdge,
  type PinnedWorkingFolder,
} from '@/src/registry/barRegistry';
import {
  findNodeByPath,
  formatBytes,
  sortAndFilterChildren,
  type SortField,
  type VirtualFsNode,
} from '@/src/registry/virtualFs';

interface RelativeExplorerPopupProps {
  folder: PinnedWorkingFolder | null;
  barBox: AnchorBox | null;
  barEdge: BarEdge;
  stageSize: { width: number; height: number };
  fsTree: VirtualFsNode[];
  onClose: () => void;
  onCreateFolder: (parentPath: string, name: string) => void;
  onCreateFile: (parentPath: string, name: string) => void;
  onRenameNode: (targetPath: string, nextName: string) => void;
  onDeleteNode: (targetPath: string) => void;
}

export function RelativeExplorerPopup({
  folder,
  barBox,
  barEdge,
  stageSize,
  fsTree,
  onClose,
  onCreateFolder,
  onCreateFile,
  onRenameNode,
  onDeleteNode,
}: RelativeExplorerPopupProps) {
  const [currentPath, setCurrentPath] = useState<string>('');
  const [historyBack, setHistoryBack] = useState<string[]>([]);
  const [historyForward, setHistoryForward] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('name');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [selectedFile, setSelectedFile] = useState<VirtualFsNode | null>(null);
  const [copiedPath, setCopiedPath] = useState(false);

  const [creatingMode, setCreatingMode] = useState<'folder' | 'file' | null>(null);
  const [newName, setNewName] = useState('');
  const [renamingPath, setRenamingPath] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');

  useEffect(() => {
    if (!folder) return;
    setCurrentPath(folder.path);
    setHistoryBack([]);
    setHistoryForward([]);
    setQuery('');
    setSelectedFile(null);
    setCreatingMode(null);
    setNewName('');
    setRenamingPath(null);
  }, [folder?.id, folder?.path]);

  useEffect(() => {
    if (!folder) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (creatingMode) {
          setCreatingMode(null);
        } else if (renamingPath) {
          setRenamingPath(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [folder, creatingMode, renamingPath, onClose]);

  const currentNode = useMemo(() => {
    if (!currentPath) return null;
    return findNodeByPath(fsTree, currentPath);
  }, [fsTree, currentPath]);

  const visibleEntries = useMemo(() => {
    const children = currentNode?.children ?? [];
    return sortAndFilterChildren(children, query, sortField);
  }, [currentNode, query, sortField]);

  if (!folder || !barBox) return null;

  const gap = 8;
  let popupLeft = barBox.left;
  let popupTop = barBox.top + barBox.height + gap;
  let popupWidth = barBox.width;
  let popupHeight = 440;

  if (barEdge === 'top') {
    popupLeft = barBox.left;
    popupWidth = barBox.width;
    popupTop = barBox.top + barBox.height + gap;
    popupHeight = Math.max(260, Math.min(480, stageSize.height - popupTop - 16));
  } else if (barEdge === 'bottom') {
    popupLeft = barBox.left;
    popupWidth = barBox.width;
    popupHeight = Math.max(260, Math.min(480, barBox.top - gap - 16));
    popupTop = barBox.top - popupHeight - gap;
  } else {
    popupTop = barBox.top;
    popupHeight = barBox.height;
    popupLeft = barBox.left + barBox.width + gap;
    popupWidth = Math.max(360, Math.min(720, stageSize.width - popupLeft - 16));
  }

  const navigateTo = (nextPath: string, pushHistory = true) => {
    if (nextPath === currentPath) return;
    if (pushHistory && currentPath) {
      setHistoryBack((prev) => [...prev, currentPath]);
      setHistoryForward([]);
    }
    setCurrentPath(nextPath);
    setSelectedFile(null);
    setCreatingMode(null);
    setRenamingPath(null);
  };

  const canGoUp = currentPath.length > folder.path.length;

  const goUp = () => {
    if (!canGoUp) return;
    const parts = currentPath.split('/');
    parts.pop();
    const parentPath = parts.join('/');
    if (parentPath.length >= folder.path.length) {
      navigateTo(parentPath, true);
    }
  };

  const goBack = () => {
    if (historyBack.length === 0) return;
    const prev = historyBack[historyBack.length - 1];
    setHistoryBack((list) => list.slice(0, -1));
    setHistoryForward((list) => [currentPath, ...list]);
    setCurrentPath(prev);
    setSelectedFile(null);
  };

  const goForward = () => {
    if (historyForward.length === 0) return;
    const [next, ...rest] = historyForward;
    setHistoryForward(rest);
    setHistoryBack((list) => [...list, currentPath]);
    setCurrentPath(next);
    setSelectedFile(null);
  };

  const relativeSegments = currentPath
    .slice(folder.path.length)
    .split('/')
    .filter(Boolean);

  const breadcrumbs = [
    { label: folder.label, path: folder.path },
    ...relativeSegments.map((seg, idx) => ({
      label: seg,
      path: `${folder.path}/${relativeSegments.slice(0, idx + 1).join('/')}`,
    })),
  ];

  const handleCopyPath = async () => {
    try {
      await navigator.clipboard.writeText(currentPath);
    } catch {
      // Ignore clipboard failures in restricted frames
    }
    setCopiedPath(true);
    setTimeout(() => setCopiedPath(false), 1400);
  };

  const submitCreate = () => {
    const trimmed = newName.trim();
    if (!trimmed || !creatingMode) return;
    if (creatingMode === 'folder') {
      onCreateFolder(currentPath, trimmed);
    } else {
      onCreateFile(currentPath, trimmed);
    }
    setNewName('');
    setCreatingMode(null);
  };

  const submitRename = () => {
    if (!renamingPath || !renameDraft.trim()) {
      setRenamingPath(null);
      return;
    }
    onRenameNode(renamingPath, renameDraft.trim());
    if (selectedFile?.path === renamingPath) {
      setSelectedFile(null);
    }
    setRenamingPath(null);
    setRenameDraft('');
  };

  const accentHex = getAccentHex(folder.accent);

  return (
    <div
      className="absolute z-40 bg-[#141923]/96 backdrop-blur-md border border-white/12 rounded-xl shadow-2xl flex flex-col overflow-hidden transition-settle"
      style={{
        left: `${popupLeft}px`,
        top: `${popupTop}px`,
        width: `${popupWidth}px`,
        height: `${popupHeight}px`,
      }}
      role="region"
      aria-label={`Explorer for ${folder.label}`}
    >
      {/* Minimal single-line header */}
      <div className="flex items-center justify-between gap-3 px-3 py-2 border-b border-white/[0.08]">
        <div className="flex items-center gap-1 min-w-0">
          <button
            type="button"
            onClick={goBack}
            disabled={historyBack.length === 0}
            aria-label="Back"
            className="p-1.5 rounded-md text-[#94a3b8] hover:text-[#f1f5f9] hover:bg-white/[0.06] disabled:opacity-25 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={goForward}
            disabled={historyForward.length === 0}
            aria-label="Forward"
            className="p-1.5 rounded-md text-[#94a3b8] hover:text-[#f1f5f9] hover:bg-white/[0.06] disabled:opacity-25 cursor-pointer"
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={goUp}
            disabled={!canGoUp}
            aria-label="Up"
            className="p-1.5 rounded-md text-[#94a3b8] hover:text-[#f1f5f9] hover:bg-white/[0.06] disabled:opacity-25 cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>

          <nav
            aria-label="Breadcrumbs"
            className="flex items-center gap-1 ml-1 overflow-x-auto explorer-scroll"
          >
            {breadcrumbs.map((crumb, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return (
                <div key={crumb.path} className="flex items-center gap-1 shrink-0">
                  {idx > 0 && (
                    <span className="text-[#475569] text-xs" aria-hidden="true">
                      /
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => navigateTo(crumb.path, true)}
                    className={`px-1.5 py-0.5 rounded text-xs cursor-pointer whitespace-nowrap transition-colors ${
                      isLast
                        ? 'text-[#f1f5f9] font-medium'
                        : 'text-[#94a3b8] hover:text-[#f1f5f9]'
                    }`}
                  >
                    {crumb.label}
                  </button>
                </div>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Filter..."
            className="w-36 sm:w-48"
          />

          <select
            aria-label="Sort"
            value={sortField}
            onChange={(e) => setSortField(e.target.value as SortField)}
            className="bg-[#0e121a] border border-white/10 rounded-lg px-2 py-1.5 text-xs text-[#cbd5e1] focus:outline-none focus:border-[#3b82f6] cursor-pointer"
          >
            <option value="name">Name</option>
            <option value="size">Size</option>
            <option value="modified">Modified</option>
          </select>

          <div className="flex items-center bg-[#0e121a] border border-white/10 rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`p-1 rounded cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-[#252e3d] text-[#f1f5f9]'
                  : 'text-[#64748b] hover:text-[#cbd5e1]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`p-1 rounded cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-[#252e3d] text-[#f1f5f9]'
                  : 'text-[#64748b] hover:text-[#cbd5e1]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setCreatingMode('folder');
              setNewName('');
            }}
            title="New folder"
            aria-label="New folder"
            className="p-1.5 rounded-md text-[#94a3b8] hover:text-[#f1f5f9] hover:bg-white/[0.06] cursor-pointer"
          >
            <FolderPlus className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setCreatingMode('file');
              setNewName('');
            }}
            title="New file"
            aria-label="New file"
            className="p-1.5 rounded-md text-[#94a3b8] hover:text-[#f1f5f9] hover:bg-white/[0.06] cursor-pointer"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleCopyPath}
            title="Copy path"
            aria-label="Copy path"
            className="p-1.5 rounded-md text-[#94a3b8] hover:text-[#f1f5f9] hover:bg-white/[0.06] cursor-pointer"
          >
            {copiedPath ? (
              <Check className="w-3.5 h-3.5 text-[#16a34a]" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            title="Close explorer"
            aria-label="Close explorer"
            className="p-1.5 rounded-md text-[#94a3b8] hover:text-[#f1f5f9] hover:bg-white/[0.06] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Inline Create Row */}
      {creatingMode && (
        <div className="flex items-center gap-2 px-3 py-2 bg-[#0e121a] border-b border-white/[0.08]">
          <input
            type="text"
            autoFocus
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submitCreate();
            }}
            placeholder={
              creatingMode === 'folder' ? 'Folder name...' : 'File name...'
            }
            className="flex-1 bg-[#141923] border border-white/15 rounded-md px-2.5 py-1 text-xs text-[#f1f5f9] placeholder:text-[#64748b] focus:outline-none focus:border-[#3b82f6]"
          />
          <ActionButton variant="primary" size="sm" onClick={submitCreate}>
            Create
          </ActionButton>
          <ActionButton
            variant="ghost"
            size="sm"
            onClick={() => setCreatingMode(null)}
          >
            Cancel
          </ActionButton>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        <div className="flex-1 overflow-y-auto explorer-scroll p-2">
          {visibleEntries.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs text-[#64748b]">
              {query ? 'No matching items.' : 'Empty folder.'}
            </div>
          ) : viewMode === 'list' ? (
            <div className="divide-y divide-white/[0.04]">
              {visibleEntries.map((entry) => {
                const isSelected = selectedFile?.path === entry.path;
                const isRenaming = renamingPath === entry.path;
                return (
                  <div
                    key={entry.id}
                    className={`group flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg transition-colors ${
                      isSelected ? 'bg-white/[0.08]' : 'hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      {entry.type === 'folder' ? (
                        <Folder
                          className="w-4 h-4 shrink-0"
                          style={{ color: accentHex }}
                        />
                      ) : entry.extension === 'rs' ||
                        entry.extension === 'toml' ||
                        entry.extension === 'json' ||
                        entry.extension === 'css' ? (
                        <FileCode2 className="w-4 h-4 text-[#94a3b8] shrink-0" />
                      ) : (
                        <FileText className="w-4 h-4 text-[#94a3b8] shrink-0" />
                      )}

                      {isRenaming ? (
                        <div className="flex items-center gap-1.5 flex-1">
                          <input
                            type="text"
                            autoFocus
                            value={renameDraft}
                            onChange={(e) => setRenameDraft(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') submitRename();
                            }}
                            className="flex-1 bg-[#0e121a] border border-[#3b82f6] rounded px-2 py-0.5 text-xs text-[#f1f5f9] focus:outline-none"
                          />
                          <ActionButton variant="primary" size="sm" onClick={submitRename}>
                            Save
                          </ActionButton>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            if (entry.type === 'folder') {
                              navigateTo(entry.path, true);
                            } else {
                              setSelectedFile(entry);
                            }
                          }}
                          className="text-left text-xs font-medium text-[#f1f5f9] truncate cursor-pointer flex-1"
                        >
                          {entry.name}
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="hidden group-hover:flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setRenamingPath(entry.path);
                            setRenameDraft(entry.name);
                          }}
                          aria-label={`Rename ${entry.name}`}
                          className="p-1 rounded text-[#94a3b8] hover:text-[#f1f5f9] cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (selectedFile?.path === entry.path) {
                              setSelectedFile(null);
                            }
                            onDeleteNode(entry.path);
                          }}
                          aria-label={`Delete ${entry.name}`}
                          className="p-1 rounded text-[#94a3b8] hover:text-[#fca5a5] cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="font-mono-tabular text-[11px] text-[#64748b] w-14 text-right">
                        {entry.type === 'folder'
                          ? `${entry.children?.length ?? 0}`
                          : formatBytes(entry.sizeBytes)}
                      </span>
                      <span className="font-mono-tabular text-[11px] text-[#64748b] hidden sm:inline">
                        {entry.modifiedAt}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1">
              {visibleEntries.map((entry) => {
                const isSelected = selectedFile?.path === entry.path;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => {
                      if (entry.type === 'folder') {
                        navigateTo(entry.path, true);
                      } else {
                        setSelectedFile(entry);
                      }
                    }}
                    className={`flex flex-col items-start gap-2 p-2.5 rounded-lg border text-left cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-white/[0.08] border-[#3b82f6]/60'
                        : 'bg-[#0e121a]/60 border-white/[0.06] hover:bg-white/[0.04]'
                    }`}
                  >
                    {entry.type === 'folder' ? (
                      <Folder className="w-4 h-4" style={{ color: accentHex }} />
                    ) : (
                      <FileText className="w-4 h-4 text-[#94a3b8]" />
                    )}
                    <div className="w-full min-w-0">
                      <p className="text-xs font-medium text-[#f1f5f9] truncate">
                        {entry.name}
                      </p>
                      <p className="font-mono-tabular text-[10px] text-[#64748b] mt-0.5">
                        {entry.type === 'folder'
                          ? `${entry.children?.length ?? 0} items`
                          : formatBytes(entry.sizeBytes)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Minimal Split File Preview */}
        {selectedFile && (
          <div className="w-64 sm:w-72 border-l border-white/[0.08] bg-[#0e121a]/80 flex flex-col shrink-0">
            <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-white/[0.08]">
              <span className="text-xs font-medium text-[#f1f5f9] truncate">
                {selectedFile.name}
              </span>
              <button
                type="button"
                onClick={() => setSelectedFile(null)}
                aria-label="Close preview"
                className="p-1 rounded text-[#64748b] hover:text-[#f1f5f9] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <pre className="flex-1 p-3 font-mono-tabular text-[11px] leading-relaxed text-[#cbd5e1] overflow-auto explorer-scroll whitespace-pre-wrap break-words">
              {selectedFile.content || 'Empty file.'}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
