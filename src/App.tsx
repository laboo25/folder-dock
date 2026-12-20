/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ArrowLeftRight,
  ChevronUp,
  Eye,
  EyeOff,
  FolderPlus,
  Power,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FolderBar, type AnchorBox } from '@/src/components/dock/FolderBar';
import { RelativeExplorerPopup } from '@/src/components/explorer/RelativeExplorerPopup';
import { ActionButton } from '@/src/components/ui/ActionButton';
import { AppIcon } from '@/src/components/ui/AppIcon';
import { AddFolderModal } from '@/src/components/workspace/AddFolderModal';
import {
  ProjectDrawer,
  type DrawerSection,
} from '@/src/components/workspace/ProjectDrawer';
import { APP_META } from '@/src/registry/appMeta';
import {
  loadDockBarConfig,
  saveDockBarConfig,
  type BarEdge,
  type DockBarConfig,
  type PinnedWorkingFolder,
} from '@/src/registry/barRegistry';
import {
  deleteNodeByPath,
  ensureRootFolder,
  insertChildNode,
  loadVirtualFs,
  renameNodeByPath,
  saveVirtualFs,
  type VirtualFsNode,
} from '@/src/registry/virtualFs';

export default function App() {
  const [barConfig, setBarConfig] = useState<DockBarConfig>(() => loadDockBarConfig());
  const [fsTree, setFsTree] = useState<VirtualFsNode[]>(() => loadVirtualFs());

  const [activeFolder, setActiveFolder] = useState<PinnedWorkingFolder | null>(null);
  const [barBox, setBarBox] = useState<AnchorBox | null>(null);
  const [dockVisible, setDockVisible] = useState(true);
  const [trayMenuOpen, setTrayMenuOpen] = useState(false);
  const [appExited, setAppExited] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [drawerSection, setDrawerSection] = useState<DrawerSection>(null);
  const [wallpaperFailed, setWallpaperFailed] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const [stageSize, setStageSize] = useState({ width: 1200, height: 640 });

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const updateSize = () => {
      setStageSize({
        width: el.clientWidth,
        height: el.clientHeight,
      });
    };
    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleBarBoxChange = useCallback((box: AnchorBox) => {
    setBarBox((prev) => {
      if (
        prev &&
        Math.abs(prev.left - box.left) < 0.5 &&
        Math.abs(prev.top - box.top) < 0.5 &&
        Math.abs(prev.width - box.width) < 0.5 &&
        Math.abs(prev.height - box.height) < 0.5
      ) {
        return prev;
      }
      return box;
    });
  }, []);

  const updateBarConfig = (updater: (prev: DockBarConfig) => DockBarConfig) => {
    setBarConfig((prev) => {
      const next = updater(prev);
      saveDockBarConfig(next);
      return next;
    });
  };

  const handleSelectFolder = (folder: PinnedWorkingFolder) => {
    setActiveFolder((prev) => (prev?.id === folder.id ? null : folder));
  };

  const handleAddFolder = (
    draft: Omit<PinnedWorkingFolder, 'id'>,
    seededChildren?: VirtualFsNode[],
  ) => {
    const newFolder: PinnedWorkingFolder = {
      ...draft,
      id: `fld-${Date.now()}`,
    };

    setFsTree((prevTree) => {
      if (seededChildren) {
        const withoutDup = prevTree.filter((n) => n.path !== newFolder.path);
        const nextTree: VirtualFsNode[] = [
          ...withoutDup,
          {
            id: `root-${Date.now()}`,
            name: newFolder.label,
            path: newFolder.path,
            type: 'folder',
            sizeBytes: 0,
            modifiedAt: 'Local',
            children: seededChildren,
          },
        ];
        saveVirtualFs(nextTree);
        return nextTree;
      }
      return ensureRootFolder(prevTree, newFolder.path, newFolder.label);
    });

    updateBarConfig((prev) => ({
      ...prev,
      folders: [...prev.folders, newFolder],
    }));
  };

  const handleRemoveFolder = (id: string) => {
    if (activeFolder?.id === id) {
      setActiveFolder(null);
    }
    updateBarConfig((prev) => ({
      ...prev,
      folders: prev.folders.filter((f) => f.id !== id),
    }));
  };

  const handleMoveFolder = (id: string, delta: number) => {
    updateBarConfig((prev) => {
      const idx = prev.folders.findIndex((f) => f.id === id);
      if (idx === -1) return prev;
      const target = Math.max(0, Math.min(prev.folders.length - 1, idx + delta));
      if (target === idx) return prev;
      const nextList = [...prev.folders];
      const [item] = nextList.splice(idx, 1);
      nextList.splice(target, 0, item);
      return { ...prev, folders: nextList };
    });
  };

  const handleChangeEdge = (edge: BarEdge) => {
    updateBarConfig((prev) => ({ ...prev, edge }));
  };

  const handleToggleCompact = () => {
    updateBarConfig((prev) => ({ ...prev, compactLabels: !prev.compactLabels }));
  };

  const handleCreateFolder = (parentPath: string, name: string) => {
    setFsTree((prev) =>
      insertChildNode(prev, parentPath, {
        name,
        type: 'folder',
        sizeBytes: 0,
      }),
    );
  };

  const handleCreateFile = (parentPath: string, name: string) => {
    const ext = name.includes('.') ? name.split('.').pop()?.toLowerCase() : 'txt';
    setFsTree((prev) =>
      insertChildNode(prev, parentPath, {
        name,
        type: 'file',
        sizeBytes: 120,
        extension: ext,
        content: `// ${name}\nCreated inside FolderDock built-in explorer.`,
      }),
    );
  };

  const handleRenameNode = (targetPath: string, nextName: string) => {
    setFsTree((prev) => renameNodeByPath(prev, targetPath, nextName));
  };

  const handleDeleteNode = (targetPath: string) => {
    setFsTree((prev) => deleteNodeByPath(prev, targetPath));
  };

  const handlePinSubfolder = (folderPath: string, label: string) => {
    if (barConfig.folders.some((f) => f.path === folderPath)) return;
    updateBarConfig((prev) => ({
      ...prev,
      folders: [
        ...prev.folders,
        {
          id: `fld-${Date.now()}`,
          label,
          path: folderPath,
          accent: 'cobalt',
          iconKey: 'folder',
        },
      ],
    }));
  };

  const handleCycleEdgeFromTray = () => {
    const order: BarEdge[] = ['top', 'bottom', 'left'];
    const next = order[(order.indexOf(barConfig.edge) + 1) % order.length];
    handleChangeEdge(next);
    if (!dockVisible) setDockVisible(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0b0e14] text-[#f1f5f9]">
      {/* Top Bar Contract: exactly 3 zones separated by gap-8 */}
      <header className="h-14 flex items-center justify-between gap-8 px-6 border-b border-white/[0.08] bg-[#0e121a]">
        <a
          href="#desktop-sim"
          onClick={(e) => {
            e.preventDefault();
            setDrawerSection(null);
          }}
          className="inline-flex items-center gap-2 font-display text-base font-bold tracking-tight text-[#f1f5f9] whitespace-nowrap shrink-0"
        >
          <AppIcon size={20} />
          <span>{APP_META.name}</span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-xs font-medium text-[#94a3b8]"
        >
          <button
            type="button"
            onClick={() => setDrawerSection(null)}
            className={`cursor-pointer whitespace-nowrap shrink-0 transition-colors pb-0.5 ${
              drawerSection === null
                ? 'text-[#f1f5f9] border-b border-[#3b82f6]'
                : 'hover:text-[#f1f5f9]'
            }`}
          >
            Desktop Sim
          </button>
          <button
            type="button"
            onClick={() => setDrawerSection('rust-source')}
            className={`cursor-pointer whitespace-nowrap shrink-0 transition-colors pb-0.5 ${
              drawerSection === 'rust-source'
                ? 'text-[#f1f5f9] border-b border-[#3b82f6]'
                : 'hover:text-[#f1f5f9]'
            }`}
          >
            Rust Source
          </button>
          <button
            type="button"
            onClick={() => setDrawerSection('alpha-roadmap')}
            className={`cursor-pointer whitespace-nowrap shrink-0 transition-colors pb-0.5 ${
              drawerSection === 'alpha-roadmap'
                ? 'text-[#f1f5f9] border-b border-[#3b82f6]'
                : 'hover:text-[#f1f5f9]'
            }`}
          >
            Alpha Roadmap
          </button>
          <button
            type="button"
            onClick={() => setDrawerSection('release-pipeline')}
            className={`cursor-pointer whitespace-nowrap shrink-0 transition-colors pb-0.5 ${
              drawerSection === 'release-pipeline'
                ? 'text-[#f1f5f9] border-b border-[#3b82f6]'
                : 'hover:text-[#f1f5f9]'
            }`}
          >
            Release Pipeline
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <ActionButton variant="primary" onClick={() => setAddModalOpen(true)}>
            Add Working Folder
          </ActionButton>
        </div>
      </header>

      {/* Main Minimal Desktop Simulation Workspace */}
      <main className="flex-1 flex flex-col px-6 py-4 max-w-[1440px] w-full mx-auto">
        <div
          ref={stageRef}
          className="relative flex-1 min-h-[620px] rounded-2xl border border-white/10 overflow-hidden bg-gradient-to-br from-[#0e131b] via-[#131924] to-[#0b0e14] shadow-2xl"
        >
          {!wallpaperFailed && (
            <img
              src={APP_META.wallpaperPath}
              alt="Minimalist desktop surface backdrop"
              referrerPolicy="no-referrer"
              onError={() => setWallpaperFailed(true)}
              className="absolute inset-0 w-full h-full object-cover opacity-80 pointer-events-none select-none"
            />
          )}
          <div
            className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/25 pointer-events-none"
            aria-hidden="true"
          />

          <div
            className="absolute inset-0 z-10"
            onClick={() => {
              if (activeFolder) {
                setActiveFolder(null);
              }
            }}
            aria-hidden="true"
          />

          {dockVisible && !appExited && (
            <>
              <FolderBar
                folders={barConfig.folders}
                activeFolderId={activeFolder?.id ?? null}
                edge={barConfig.edge}
                compactLabels={barConfig.compactLabels}
                stageRef={stageRef}
                onBarBoxChange={handleBarBoxChange}
                onSelectFolder={handleSelectFolder}
                onAddFolderClick={() => setAddModalOpen(true)}
                onRemoveFolder={handleRemoveFolder}
                onMoveFolder={handleMoveFolder}
                onChangeEdge={handleChangeEdge}
                onToggleCompact={handleToggleCompact}
                onHideToTray={() => {
                  setDockVisible(false);
                  setActiveFolder(null);
                }}
              />

              <RelativeExplorerPopup
                folder={activeFolder}
                barBox={barBox}
                barEdge={barConfig.edge}
                stageSize={stageSize}
                fsTree={fsTree}
                pinnedPaths={barConfig.folders.map((f) => f.path)}
                onClose={() => setActiveFolder(null)}
                onPinFolder={handlePinSubfolder}
                onCreateFolder={handleCreateFolder}
                onCreateFile={handleCreateFile}
                onRenameNode={handleRenameNode}
                onDeleteNode={handleDeleteNode}
              />
            </>
          )}

          {/* Interactive Simulated Windows System Tray & Menu */}
          <div className="absolute bottom-3 right-3 z-40 flex flex-col items-end gap-2">
            {trayMenuOpen && !appExited && (
              <div
                className="w-60 explorer-surface rounded-xl p-1.5 text-xs text-[#e2e8f0]"
                role="menu"
                aria-label="FolderDock tray menu"
              >
                <div className="px-2.5 py-1.5 flex items-center gap-2 text-[11px] text-[#6c7d96] border-b border-white/[0.07] mb-1">
                  <AppIcon size={14} />
                  <span>
                    {APP_META.name} · v{APP_META.version}
                  </span>
                </div>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setDockVisible((v) => !v);
                    setActiveFolder(null);
                    setTrayMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 text-left px-2.5 py-1.5 rounded-lg hover:bg-white/[0.07] cursor-pointer transition-colors"
                >
                  {dockVisible ? (
                    <EyeOff className="w-3.5 h-3.5 text-[#9fb0c6] shrink-0" strokeWidth={1.8} />
                  ) : (
                    <Eye className="w-3.5 h-3.5 text-[#60a5fa] shrink-0" strokeWidth={1.8} />
                  )}
                  <span>{dockVisible ? 'Hide Dock to Tray' : 'Show Dock'}</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setTrayMenuOpen(false);
                    setDockVisible(true);
                    setAddModalOpen(true);
                  }}
                  className="w-full flex items-center gap-2.5 text-left px-2.5 py-1.5 rounded-lg hover:bg-white/[0.07] cursor-pointer transition-colors"
                >
                  <FolderPlus className="w-3.5 h-3.5 text-[#9fb0c6] shrink-0" strokeWidth={1.8} />
                  <span>Add Working Folder...</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    handleCycleEdgeFromTray();
                    setTrayMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 text-left px-2.5 py-1.5 rounded-lg hover:bg-white/[0.07] cursor-pointer transition-colors"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5 text-[#9fb0c6] shrink-0" strokeWidth={1.8} />
                  <span>Switch Dock Edge ({barConfig.edge})</span>
                </button>
                <div className="my-1 border-t border-white/[0.07]" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setTrayMenuOpen(false);
                    setActiveFolder(null);
                    setDockVisible(false);
                    setAppExited(true);
                  }}
                  className="w-full flex items-center gap-2.5 text-left px-2.5 py-1.5 rounded-lg text-[#fca5a5] hover:bg-[#dc2626]/15 cursor-pointer transition-colors"
                >
                  <Power className="w-3.5 h-3.5 shrink-0" strokeWidth={1.8} />
                  <span>Quit FolderDock</span>
                </button>
              </div>
            )}

            {appExited ? (
              <button
                type="button"
                onClick={() => {
                  setAppExited(false);
                  setDockVisible(true);
                }}
                className="h-8 inline-flex items-center gap-2 px-3 rounded-lg bg-[#111620]/90 backdrop-blur-md border border-[#3b82f6]/50 text-[#f8fafc] hover:bg-[#1d2431] cursor-pointer transition-colors"
              >
                <AppIcon size={16} />
                <span className="text-xs font-medium leading-none whitespace-nowrap">
                  Relaunch FolderDock
                </span>
              </button>
            ) : (
              <div
                className={`h-8 flex items-center rounded-lg bg-[#111620]/90 backdrop-blur-md border overflow-hidden transition-colors ${
                  dockVisible ? 'border-white/15' : 'border-[#3b82f6]/60'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setDockVisible((v) => !v);
                    setActiveFolder(null);
                  }}
                  title={`${APP_META.name} v${APP_META.version} — Click tray icon to ${dockVisible ? 'hide' : 'show'} dock`}
                  aria-label="System tray toggle"
                  className={`h-full inline-flex items-center gap-2 px-3 hover:bg-[#1d2431] transition-colors cursor-pointer ${
                    dockVisible ? 'text-[#cbd5e1]' : 'text-[#f1f5f9]'
                  }`}
                >
                  <AppIcon size={16} />
                  <span className="text-xs font-medium leading-none whitespace-nowrap">
                    {dockVisible ? 'Tray' : 'Show Dock'}
                  </span>
                </button>
                <span className="w-px h-4 bg-white/[0.12] shrink-0" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => setTrayMenuOpen((o) => !o)}
                  title="Open Tray Menu (Quit / Edge / Add)"
                  aria-label="Open tray menu"
                  className={`h-full w-8 inline-flex items-center justify-center hover:bg-[#1d2431] cursor-pointer transition-colors ${
                    trayMenuOpen ? 'text-[#f8fafc] bg-white/[0.06]' : 'text-[#9fb0c6] hover:text-[#f8fafc]'
                  }`}
                >
                  <ChevronUp
                    className={`w-3.5 h-3.5 transition-transform duration-150 ${
                      trayMenuOpen ? 'rotate-180' : ''
                    }`}
                    strokeWidth={2}
                  />
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      <AddFolderModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onAddFolder={handleAddFolder}
      />

      <ProjectDrawer
        section={drawerSection}
        onClose={() => setDrawerSection(null)}
      />
    </div>
  );
}
