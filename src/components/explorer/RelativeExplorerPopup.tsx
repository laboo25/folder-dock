import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Copy,
  Eye,
  EyeOff,
  FileCode2,
  FileCog,
  FileImage,
  FileJson,
  FilePlus2,
  FileText,
  Folder,
  FolderOpen,
  FolderPlus,
  LayoutGrid,
  List,
  Pencil,
  Pin,
  RotateCw,
  Terminal,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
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
  pinnedPaths: string[];
  onClose: () => void;
  onPinFolder: (folderPath: string, label: string) => void;
  onCreateFolder: (parentPath: string, name: string) => void;
  onCreateFile: (parentPath: string, name: string) => void;
  onRenameNode: (targetPath: string, nextName: string) => void;
  onDeleteNode: (targetPath: string) => void;
}

function renderEntryIcon(entry: VirtualFsNode, accentHex: string, sizeClass = 'w-4 h-4') {
  if (entry.type === 'folder') {
    return (
      <Folder
        className={`${sizeClass} shrink-0`}
        style={{ color: accentHex, fill: `${accentHex}26` }}
        strokeWidth={1.8}
      />
    );
  }
  const ext = (entry.extension ?? entry.name.split('.').pop() ?? '').toLowerCase();
  if (['json', 'lock'].includes(ext)) {
    return <FileJson className={`${sizeClass} text-[#fbbf24] shrink-0`} strokeWidth={1.75} />;
  }
  if (['toml', 'yaml', 'yml', 'env', 'ini', 'iss'].includes(ext)) {
    return <FileCog className={`${sizeClass} text-[#a5b4fc] shrink-0`} strokeWidth={1.75} />;
  }
  if (['png', 'jpg', 'jpeg', 'svg', 'ico', 'webp'].includes(ext)) {
    return <FileImage className={`${sizeClass} text-[#6ee7b7] shrink-0`} strokeWidth={1.75} />;
  }
  if (['rs', 'ts', 'tsx', 'js', 'jsx', 'css', 'html', 'py', 'go', 'sh'].includes(ext)) {
    return <FileCode2 className={`${sizeClass} text-[#7dd3fc] shrink-0`} strokeWidth={1.75} />;
  }
  return <FileText className={`${sizeClass} text-[#9fb0c6] shrink-0`} strokeWidth={1.75} />;
}

export function RelativeExplorerPopup({
  folder,
  barBox,
  barEdge,
  stageSize,
  fsTree,
  pinnedPaths,
  onClose,
  onPinFolder,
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
  const [showHidden, setShowHidden] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [selectedFile, setSelectedFile] = useState<VirtualFsNode | null>(null);
  const [copiedPath, setCopiedPath] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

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
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }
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
    return sortAndFilterChildren(children, query, sortField, showHidden);
  }, [currentNode, query, sortField, showHidden]);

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

  const showTempNotice = (msg: string) => {
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice((curr) => (curr === msg ? null : curr)), 1800);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    showTempNotice('Refreshed');
    setTimeout(() => setRefreshing(false), 380);
  };

  const handleCopyPath = async () => {
    try {
      await navigator.clipboard.writeText(currentPath);
    } catch {
      // Ignore clipboard failures in restricted frames
    }
    setCopiedPath(true);
    showTempNotice('Path copied');
    setTimeout(() => setCopiedPath(false), 1400);
  };

  const handleOpenTerminal = async () => {
    const cmd = `cd "${currentPath}"`;
    try {
      await navigator.clipboard.writeText(cmd);
    } catch {
      // Ignore clipboard failures
    }
    showTempNotice('Terminal command copied');
  };

  const isCurrentPinned = pinnedPaths.includes(currentPath);
  const handlePinCurrent = () => {
    if (isCurrentPinned) return;
    const seg = currentPath.split('/').filter(Boolean).pop() || folder.label;
    onPinFolder(currentPath, seg);
    showTempNotice('Pinned to dock');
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
      className="absolute z-40 explorer-surface backdrop-blur-xl rounded-2xl flex flex-col overflow-hidden transition-settle"
      style={{
        left: `${popupLeft}px`,
        top: `${popupTop}px`,
        width: `${popupWidth}px`,
        height: `${popupHeight}px`,
      }}
      role="region"
      aria-label={`Explorer for ${folder.label}`}
    >
      {/* Row 1: Navigation arrows, breadcrumbs, and modern utility icon controls */}
      <div className="h-11 flex items-center justify-between gap-2 px-3 border-b border-white/[0.08] shrink-0">
        <div className="flex items-center gap-1 min-w-0 flex-1">
          <button
            type="button"
            onClick={goBack}
            disabled={historyBack.length === 0}
            aria-label="Back"
            className="h-7 w-7 inline-flex items-center justify-center rounded-md text-[#9fb0c6] hover:text-[#f8fafc] hover:bg-white/[0.08] disabled:opacity-25 cursor-pointer shrink-0 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.9} />
          </button>
          <button
            type="button"
            onClick={goForward}
            disabled={historyForward.length === 0}
            aria-label="Forward"
            className="h-7 w-7 inline-flex items-center justify-center rounded-md text-[#9fb0c6] hover:text-[#f8fafc] hover:bg-white/[0.08] disabled:opacity-25 cursor-pointer shrink-0 transition-colors"
          >
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.9} />
          </button>
          <button
            type="button"
            onClick={goUp}
            disabled={!canGoUp}
            aria-label="Up"
            className="h-7 w-7 inline-flex items-center justify-center rounded-md text-[#9fb0c6] hover:text-[#f8fafc] hover:bg-white/[0.08] disabled:opacity-25 cursor-pointer shrink-0 transition-colors"
          >
            <ArrowUp className="w-3.5 h-3.5" strokeWidth={1.9} />
          </button>

          <span className="w-px h-4 bg-white/[0.09] mx-1 shrink-0" aria-hidden="true" />

          <nav
            aria-label="Breadcrumbs"
            className="flex items-center gap-1 min-w-0 overflow-x-auto explorer-scroll"
          >
            {breadcrumbs.map((crumb, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return (
                <div key={crumb.path} className="flex items-center gap-1 shrink-0">
                  {idx > 0 && (
                    <span className="text-[#4e5d75] text-xs" aria-hidden="true">
                      /
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => navigateTo(crumb.path, true)}
                    className={`h-7 px-2 rounded-md text-xs cursor-pointer whitespace-nowrap transition-colors inline-flex items-center gap-1.5 ${
                      isLast
                        ? 'text-[#f8fafc] font-semibold bg-white/[0.06]'
                        : 'text-[#9fb0c6] hover:text-[#f8fafc] hover:bg-white/[0.04]'
                    }`}
                  >
                    {idx === 0 && (
                      <Folder
                        className="w-3.5 h-3.5 shrink-0"
                        style={{ color: accentHex, fill: `${accentHex}26` }}
                        strokeWidth={1.8}
                      />
                    )}
                    <span>{crumb.label}</span>
                  </button>
                </div>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-0.5 shrink-0 pl-2 border-l border-white/[0.08]">
          <button
            type="button"
            onClick={() => {
              setCreatingMode('folder');
              setNewName('');
            }}
            title="New folder"
            aria-label="New folder"
            className="h-7 w-7 inline-flex items-center justify-center rounded-md text-[#9fb0c6] hover:text-[#f8fafc] hover:bg-white/[0.08] cursor-pointer transition-colors"
          >
            <FolderPlus className="w-3.5 h-3.5" strokeWidth={1.8} />
          </button>

          <button
            type="button"
            onClick={() => {
              setCreatingMode('file');
              setNewName('');
            }}
            title="New file"
            aria-label="New file"
            className="h-7 w-7 inline-flex items-center justify-center rounded-md text-[#9fb0c6] hover:text-[#f8fafc] hover:bg-white/[0.08] cursor-pointer transition-colors"
          >
            <FilePlus2 className="w-3.5 h-3.5" strokeWidth={1.8} />
          </button>

          <button
            type="button"
            onClick={handlePinCurrent}
            disabled={isCurrentPinned}
            title={isCurrentPinned ? 'Already pinned to dock' : 'Pin this folder to dock'}
            aria-label="Pin current folder to dock"
            className={`h-7 w-7 inline-flex items-center justify-center rounded-md transition-colors ${
              isCurrentPinned
                ? 'text-[#60a5fa] bg-[#3b82f6]/15 cursor-default'
                : 'text-[#9fb0c6] hover:text-[#f8fafc] hover:bg-white/[0.08] cursor-pointer'
            }`}
          >
            <Pin className="w-3.5 h-3.5" strokeWidth={1.8} />
          </button>

          <button
            type="button"
            onClick={handleOpenTerminal}
            title="Copy terminal cd command"
            aria-label="Open terminal here"
            className="h-7 w-7 inline-flex items-center justify-center rounded-md text-[#9fb0c6] hover:text-[#f8fafc] hover:bg-white/[0.08] cursor-pointer transition-colors"
          >
            <Terminal className="w-3.5 h-3.5" strokeWidth={1.8} />
          </button>

          <button
            type="button"
            onClick={handleCopyPath}
            title="Copy path"
            aria-label="Copy path"
            className="h-7 w-7 inline-flex items-center justify-center rounded-md text-[#9fb0c6] hover:text-[#f8fafc] hover:bg-white/[0.08] cursor-pointer transition-colors"
          >
            {copiedPath ? (
              <Check className="w-3.5 h-3.5 text-[#22c55e]" strokeWidth={2.2} />
            ) : (
              <Copy className="w-3.5 h-3.5" strokeWidth={1.8} />
            )}
          </button>

          <button
            type="button"
            onClick={handleRefresh}
            title="Refresh folder"
            aria-label="Refresh folder"
            className="h-7 w-7 inline-flex items-center justify-center rounded-md text-[#9fb0c6] hover:text-[#f8fafc] hover:bg-white/[0.08] cursor-pointer transition-colors"
          >
            <RotateCw
              className={`w-3.5 h-3.5 transition-transform duration-300 ${refreshing ? 'rotate-180' : ''}`}
              strokeWidth={1.8}
            />
          </button>

          <span className="w-px h-4 bg-white/[0.08] mx-1 shrink-0" aria-hidden="true" />

          <button
            type="button"
            onClick={onClose}
            title="Close explorer (Esc)"
            aria-label="Close explorer"
            className="h-7 w-7 inline-flex items-center justify-center rounded-md text-[#9fb0c6] hover:text-[#f8fafc] hover:bg-white/[0.08] cursor-pointer transition-colors"
          >
            <X className="w-3.5 h-3.5" strokeWidth={1.9} />
          </button>
        </div>
      </div>

      {/* Row 2: Filter search, status/count, hidden toggle, sort, and view switcher */}
      <div className="h-10 flex items-center justify-between gap-2 px-3 bg-white/[0.015] border-b border-white/[0.06] shrink-0">
        <SearchField
          inputRef={searchInputRef}
          value={query}
          onChange={setQuery}
          placeholder="Filter current folder..."
          shortcutHint="Ctrl+F"
          className="flex-1 max-w-xs h-7"
        />

        <div className="flex items-center gap-2 shrink-0">
          {statusNotice ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#60a5fa] whitespace-nowrap">
              <Check className="w-3 h-3 text-[#22c55e]" strokeWidth={2.2} />
              {statusNotice}
            </span>
          ) : (
            <span className="font-mono-tabular text-[11px] text-[#6c7d96] whitespace-nowrap hidden sm:inline">
              {visibleEntries.length} {visibleEntries.length === 1 ? 'item' : 'items'}
            </span>
          )}

          <button
            type="button"
            onClick={() => setShowHidden((v) => !v)}
            title={showHidden ? 'Hide dotfiles' : 'Show hidden dotfiles'}
            aria-label="Toggle hidden files"
            className={`h-7 w-7 inline-flex items-center justify-center rounded-md border cursor-pointer transition-colors ${
              showHidden
                ? 'bg-[#3b82f6]/15 border-[#3b82f6]/45 text-[#93c5fd]'
                : 'bg-[#0c1018] border-white/10 text-[#6c7d96] hover:text-[#cbd5e1]'
            }`}
          >
            {showHidden ? (
              <Eye className="w-3.5 h-3.5" strokeWidth={1.8} />
            ) : (
              <EyeOff className="w-3.5 h-3.5" strokeWidth={1.8} />
            )}
          </button>

          <select
            aria-label="Sort"
            value={sortField}
            onChange={(e) => setSortField(e.target.value as SortField)}
            className="h-7 bg-[#0c1018] border border-white/10 rounded-md px-2 text-xs text-[#cbd5e1] focus:outline-none focus:border-[#3b82f6] cursor-pointer"
          >
            <option value="name">Sort: Name</option>
            <option value="size">Sort: Size</option>
            <option value="modified">Sort: Modified</option>
          </select>

          <div className="h-7 flex items-center bg-[#0c1018] border border-white/10 rounded-md p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`h-6 w-6 inline-flex items-center justify-center rounded cursor-pointer transition-colors ${
                viewMode === 'list'
                  ? 'bg-[#273142] text-[#f8fafc]'
                  : 'text-[#6c7d96] hover:text-[#cbd5e1]'
              }`}
            >
              <List className="w-3.5 h-3.5" strokeWidth={1.8} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`h-6 w-6 inline-flex items-center justify-center rounded cursor-pointer transition-colors ${
                viewMode === 'grid'
                  ? 'bg-[#273142] text-[#f8fafc]'
                  : 'text-[#6c7d96] hover:text-[#cbd5e1]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" strokeWidth={1.8} />
            </button>
          </div>
        </div>
      </div>

      {/* Inline Create Row */}
      {creatingMode && (
        <div className="flex items-center gap-2 px-3 py-2 bg-[#0e131b] border-b border-white/[0.08] shrink-0">
          {creatingMode === 'folder' ? (
            <FolderPlus className="w-4 h-4 text-[#60a5fa] shrink-0" strokeWidth={1.8} />
          ) : (
            <FilePlus2 className="w-4 h-4 text-[#60a5fa] shrink-0" strokeWidth={1.8} />
          )}
          <input
            type="text"
            autoFocus
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submitCreate();
            }}
            placeholder={
              creatingMode === 'folder' ? 'New folder name...' : 'New file name...'
            }
            className="flex-1 h-8 bg-[#151b26] border border-white/15 rounded-lg px-2.5 text-xs text-[#f8fafc] placeholder:text-[#6c7d96] focus:outline-none focus:border-[#3b82f6]"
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
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {viewMode === 'list' && visibleEntries.length > 0 && (
            <div className="h-7 flex items-center justify-between gap-2 px-5 border-b border-white/[0.05] text-[11px] font-medium text-[#6c7d96] shrink-0">
              <span className="pl-[26px]">Name</span>
              <div className="flex items-center gap-3 shrink-0">
                <span className="w-16 text-right">Size</span>
                <span className="w-24 text-right hidden sm:inline">Modified</span>
              </div>
            </div>
          )}

          <div className="flex-1 overflow-y-auto explorer-scroll p-2">
            {visibleEntries.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center gap-2.5 text-center p-6">
                <FolderOpen className="w-8 h-8 text-[#475569]" strokeWidth={1.5} />
                <p className="text-xs text-[#6c7d96]">
                  {query ? 'No matching items found.' : 'This folder is empty.'}
                </p>
                {!query && (
                  <ActionButton
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setCreatingMode('folder');
                      setNewName('');
                    }}
                  >
                    <FolderPlus className="w-3.5 h-3.5" strokeWidth={1.8} />
                    New Folder
                  </ActionButton>
                )}
              </div>
            ) : viewMode === 'list' ? (
              <div className="space-y-0.5">
                {visibleEntries.map((entry) => {
                  const isSelected = selectedFile?.path === entry.path;
                  const isRenaming = renamingPath === entry.path;
                  return (
                    <div
                      key={entry.id}
                      className={`group relative h-9 flex items-center justify-between gap-2 px-3 rounded-lg transition-colors ${
                        isSelected
                          ? 'bg-white/[0.09] ring-1 ring-[#3b82f6]/40'
                          : 'hover:bg-white/[0.045]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        {renderEntryIcon(entry, accentHex)}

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
                              className="flex-1 h-7 bg-[#0c1018] border border-[#3b82f6] rounded-md px-2 text-xs text-[#f8fafc] focus:outline-none"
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
                            className="text-left text-xs font-medium text-[#e2e8f0] hover:text-white truncate cursor-pointer flex-1"
                          >
                            {entry.name}
                          </button>
                        )}
                      </div>

                      <div className="relative flex items-center gap-3 shrink-0">
                        {/* Floating row hover actions so tabular Size / Modified columns never shift */}
                        {!isRenaming && (
                          <div
                            className="pointer-events-none group-hover:pointer-events-auto group-focus-within:pointer-events-auto opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 absolute right-full mr-2 top-1/2 -translate-y-1/2 flex items-center gap-0.5 pl-3 pr-1 py-0.5 rounded-md bg-[#1d2431]/95 border border-white/10 shadow-sm"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setRenamingPath(entry.path);
                                setRenameDraft(entry.name);
                              }}
                              aria-label={`Rename ${entry.name}`}
                              title="Rename"
                              className="h-6 w-6 inline-flex items-center justify-center rounded text-[#9fb0c6] hover:text-[#f8fafc] hover:bg-white/[0.08] cursor-pointer"
                            >
                              <Pencil className="w-3 h-3" strokeWidth={1.8} />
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
                              title="Delete"
                              className="h-6 w-6 inline-flex items-center justify-center rounded text-[#9fb0c6] hover:text-[#fca5a5] hover:bg-[#dc2626]/20 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" strokeWidth={1.8} />
                            </button>
                          </div>
                        )}

                        <span className="font-mono-tabular text-[11px] text-[#6c7d96] w-16 text-right">
                          {entry.type === 'folder'
                            ? `${entry.children?.length ?? 0} items`
                            : formatBytes(entry.sizeBytes)}
                        </span>
                        <span className="font-mono-tabular text-[11px] text-[#6c7d96] w-24 text-right hidden sm:inline">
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
                      className={`flex flex-col items-start gap-2.5 p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-white/[0.09] border-[#3b82f6]/55'
                          : 'bg-[#0e131b]/70 border-white/[0.07] hover:bg-white/[0.05]'
                      }`}
                    >
                      {renderEntryIcon(entry, accentHex, 'w-5 h-5')}
                      <div className="w-full min-w-0">
                        <p className="text-xs font-medium text-[#f1f5f9] truncate">
                          {entry.name}
                        </p>
                        <p className="font-mono-tabular text-[10px] text-[#6c7d96] mt-0.5">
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
        </div>

        {/* Minimal Split File Preview */}
        {selectedFile && (
          <div className="w-64 sm:w-72 border-l border-white/[0.08] bg-[#0c1018]/92 flex flex-col shrink-0">
            <div className="h-10 flex items-center justify-between gap-2 px-3 border-b border-white/[0.08] shrink-0">
              <div className="min-w-0 flex items-center gap-2">
                {renderEntryIcon(selectedFile, accentHex, 'w-3.5 h-3.5')}
                <span className="text-xs font-medium text-[#f1f5f9] truncate">
                  {selectedFile.name}
                </span>
                <span className="font-mono-tabular text-[11px] text-[#6c7d96] shrink-0">
                  {formatBytes(selectedFile.sizeBytes)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFile(null)}
                aria-label="Close preview"
                className="h-7 w-7 inline-flex items-center justify-center rounded-md text-[#6c7d96] hover:text-[#f1f5f9] hover:bg-white/[0.06] cursor-pointer shrink-0 transition-colors"
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.9} />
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
