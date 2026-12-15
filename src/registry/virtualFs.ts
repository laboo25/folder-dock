export interface VirtualFsNode {
  id: string;
  name: string;
  path: string;
  type: 'folder' | 'file';
  sizeBytes: number;
  modifiedAt: string;
  extension?: string;
  content?: string;
  children?: VirtualFsNode[];
}

export type SortField = 'name' | 'size' | 'modified';

const INITIAL_TREE: VirtualFsNode[] = [
  {
    id: 'root-folderdock',
    name: 'folderdock',
    path: '~/Projects/folderdock',
    type: 'folder',
    sizeBytes: 0,
    modifiedAt: '2026-12-15 04:30',
    children: [
      {
        id: 'fd-cargo',
        name: 'Cargo.toml',
        path: '~/Projects/folderdock/Cargo.toml',
        type: 'file',
        sizeBytes: 428,
        modifiedAt: '2026-12-15 04:28',
        extension: 'toml',
        content: `[package]\nname = "folderdock"\nversion = "0.1.0"\nedition = "2021"\n\n[dependencies]\neframe = "0.29"\negui = "0.29"\nrfd = "0.15"\nserde = { version = "1.0", features = ["derive"] }\nserde_json = "1.0"\ndirs = "5.0"\nchrono = "0.4"\nopen = "5.3"`,
      },
      {
        id: 'fd-src',
        name: 'src',
        path: '~/Projects/folderdock/src',
        type: 'folder',
        sizeBytes: 0,
        modifiedAt: '2026-12-15 04:29',
        children: [
          {
            id: 'fd-main',
            name: 'main.rs',
            path: '~/Projects/folderdock/src/main.rs',
            type: 'file',
            sizeBytes: 1840,
            modifiedAt: '2026-12-15 04:25',
            extension: 'rs',
            content: `mod bar;\nmod components;\nmod explorer;\nmod registry;\nmod theme;\nmod version;\n\nfn main() -> eframe::Result<()> {\n    eframe::run_native(\n        version::APP_NAME,\n        eframe::NativeOptions::default(),\n        Box::new(|cc| Ok(Box::new(FolderDockApp::new(cc)))),\n    )\n}`,
          },
          {
            id: 'fd-theme',
            name: 'theme.rs',
            path: '~/Projects/folderdock/src/theme.rs',
            type: 'file',
            sizeBytes: 2490,
            modifiedAt: '2026-12-15 04:22',
            extension: 'rs',
            content: `pub struct ThemeTokens;\n\nimpl ThemeTokens {\n    pub const CANVAS_BG: Color32 = Color32::from_rgb(14, 17, 23);\n    pub const SURFACE_PRIMARY: Color32 = Color32::from_rgb(22, 27, 34);\n    pub const ACCENT_COBALT: Color32 = Color32::from_rgb(59, 130, 246);\n}`,
          },
          {
            id: 'fd-version',
            name: 'version.rs',
            path: '~/Projects/folderdock/src/version.rs',
            type: 'file',
            sizeBytes: 214,
            modifiedAt: '2026-12-15 04:20',
            extension: 'rs',
            content: `pub const APP_NAME: &str = "FolderDock";\npub const APP_VERSION: &str = env!("CARGO_PKG_VERSION");\npub const APP_STAGE: &str = "Alpha";`,
          },
          {
            id: 'fd-reg',
            name: 'registry',
            path: '~/Projects/folderdock/src/registry',
            type: 'folder',
            sizeBytes: 0,
            modifiedAt: '2026-12-15 04:19',
            children: [
              {
                id: 'fd-reg-rs',
                name: 'folder_registry.rs',
                path: '~/Projects/folderdock/src/registry/folder_registry.rs',
                type: 'file',
                sizeBytes: 3120,
                modifiedAt: '2026-12-15 04:19',
                extension: 'rs',
                content: `pub struct WorkingFolder {\n    pub id: String,\n    pub label: String,\n    pub path: PathBuf,\n    pub accent: String,\n}`,
              },
            ],
          },
          {
            id: 'fd-exp',
            name: 'explorer',
            path: '~/Projects/folderdock/src/explorer',
            type: 'folder',
            sizeBytes: 0,
            modifiedAt: '2026-12-15 04:18',
            children: [
              {
                id: 'fd-exp-popup',
                name: 'popup_window.rs',
                path: '~/Projects/folderdock/src/explorer/popup_window.rs',
                type: 'file',
                sizeBytes: 8420,
                modifiedAt: '2026-12-15 04:18',
                extension: 'rs',
                content: `pub struct RelativeExplorer {\n    pub active_folder_id: Option<String>,\n    pub current_path: Option<PathBuf>,\n    pub anchor_rect: Option<Rect>,\n}`,
              },
            ],
          },
        ],
      },
      {
        id: 'fd-readme',
        name: 'README.md',
        path: '~/Projects/folderdock/README.md',
        type: 'file',
        sizeBytes: 1120,
        modifiedAt: '2026-12-15 04:15',
        extension: 'md',
        content: `# FolderDock (v0.1.0)\n\nPure Rust desktop productivity bar with built-in relative popup explorer.\nRun locally: cargo run --release`,
      },
    ],
  },
  {
    id: 'root-client-api',
    name: 'northstar-api',
    path: '~/Work/northstar-api',
    type: 'folder',
    sizeBytes: 0,
    modifiedAt: '2026-12-14 19:40',
    children: [
      {
        id: 'ns-routes',
        name: 'routes',
        path: '~/Work/northstar-api/routes',
        type: 'folder',
        sizeBytes: 0,
        modifiedAt: '2026-12-14 19:10',
        children: [
          {
            id: 'ns-auth',
            name: 'webhooks.rs',
            path: '~/Work/northstar-api/routes/webhooks.rs',
            type: 'file',
            sizeBytes: 4210,
            modifiedAt: '2026-12-14 18:55',
            extension: 'rs',
            content: `pub async fn handle_event(payload: Bytes) -> StatusCode {\n    // Verify signature header before parsing\n    StatusCode::OK\n}`,
          },
          {
            id: 'ns-health',
            name: 'health.rs',
            path: '~/Work/northstar-api/routes/health.rs',
            type: 'file',
            sizeBytes: 680,
            modifiedAt: '2026-12-14 17:12',
            extension: 'rs',
            content: `pub async fn health_check() -> &'static str {\n    "ok"\n}`,
          },
        ],
      },
      {
        id: 'ns-env',
        name: '.env.example',
        path: '~/Work/northstar-api/.env.example',
        type: 'file',
        sizeBytes: 310,
        modifiedAt: '2026-12-12 11:05',
        extension: 'env',
        content: `PORT=8080\nLOG_LEVEL=info\nDATABASE_URL=postgres://localhost/northstar`,
      },
      {
        id: 'ns-notes',
        name: 'sprint-notes.md',
        path: '~/Work/northstar-api/sprint-notes.md',
        type: 'file',
        sizeBytes: 1580,
        modifiedAt: '2026-12-14 19:40',
        extension: 'md',
        content: `# Q4 API Hardening\n- Benchmark connection pooling under 5k RPS\n- Finalize retry backoff policy for webhook workers`,
      },
    ],
  },
  {
    id: 'root-design-kit',
    name: 'design-tokens',
    path: '~/Studio/design-tokens',
    type: 'folder',
    sizeBytes: 0,
    modifiedAt: '2026-12-13 15:22',
    children: [
      {
        id: 'dk-colors',
        name: 'palette.json',
        path: '~/Studio/design-tokens/palette.json',
        type: 'file',
        sizeBytes: 940,
        modifiedAt: '2026-12-13 15:20',
        extension: 'json',
        content: `{\n  "canvas": "#0B0E14",\n  "surface": "#161B24",\n  "cobalt": "#3B82F6",\n  "amber": "#F59E0B"\n}`,
      },
      {
        id: 'dk-type',
        name: 'typography.css',
        path: '~/Studio/design-tokens/typography.css',
        type: 'file',
        sizeBytes: 1240,
        modifiedAt: '2026-12-13 14:10',
        extension: 'css',
        content: `:root {\n  --font-display: "Plus Jakarta Sans", sans-serif;\n  --font-mono: "JetBrains Mono", monospace;\n}`,
      },
      {
        id: 'dk-icons',
        name: 'exports',
        path: '~/Studio/design-tokens/exports',
        type: 'folder',
        sizeBytes: 0,
        modifiedAt: '2026-12-11 09:45',
        children: [
          {
            id: 'dk-svg',
            name: 'dock-mark.svg',
            path: '~/Studio/design-tokens/exports/dock-mark.svg',
            type: 'file',
            sizeBytes: 760,
            modifiedAt: '2026-12-11 09:45',
            extension: 'svg',
            content: `<svg viewBox="0 0 24 24" width="24" height="24"><rect x="3" y="4" width="18" height="4" rx="1.5" fill="#3B82F6"/></svg>`,
          },
        ],
      },
    ],
  },
  {
    id: 'root-docs',
    name: 'research-vault',
    path: '~/Documents/research-vault',
    type: 'folder',
    sizeBytes: 0,
    modifiedAt: '2026-12-15 01:12',
    children: [
      {
        id: 'rv-perf',
        name: 'egui-benchmarks.md',
        path: '~/Documents/research-vault/egui-benchmarks.md',
        type: 'file',
        sizeBytes: 2150,
        modifiedAt: '2026-12-15 01:12',
        extension: 'md',
        content: `# Native Rust GUI Memory Footprint\n- eframe/egui idle RSS: ~18 MB\n- Startup latency: < 45 ms\n- Zero browser runtime overhead`,
      },
      {
        id: 'rv-arch',
        name: 'release-checklist.txt',
        path: '~/Documents/research-vault/release-checklist.txt',
        type: 'file',
        sizeBytes: 540,
        modifiedAt: '2026-12-10 16:00',
        extension: 'txt',
        content: `1. Bump version in Cargo.toml & package.json\n2. Verify alpha-version.md phases\n3. Push to main -> GitHub Release auto-publishes binaries`,
      },
    ],
  },
];

const FS_STORAGE_KEY = 'folderdock_virtual_fs_v0_1_0';

export function loadVirtualFs(): VirtualFsNode[] {
  try {
    const raw = localStorage.getItem(FS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as VirtualFsNode[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to clean initial tree
  }
  return structuredClone(INITIAL_TREE);
}

export function saveVirtualFs(tree: VirtualFsNode[]): void {
  try {
    localStorage.setItem(FS_STORAGE_KEY, JSON.stringify(tree));
  } catch {
    // Ignore storage quota errors
  }
}

export function findNodeByPath(nodes: VirtualFsNode[], targetPath: string): VirtualFsNode | null {
  for (const node of nodes) {
    if (node.path === targetPath) {
      return node;
    }
    if (node.children) {
      const found = findNodeByPath(node.children, targetPath);
      if (found) return found;
    }
  }
  return null;
}

export function ensureRootFolder(
  tree: VirtualFsNode[],
  path: string,
  name: string,
): VirtualFsNode[] {
  if (findNodeByPath(tree, path)) return tree;
  const newNode: VirtualFsNode = {
    id: `folder-${Date.now()}`,
    name,
    path,
    type: 'folder',
    sizeBytes: 0,
    modifiedAt: formatNow(),
    children: [
      {
        id: `readme-${Date.now()}`,
        name: 'README.md',
        path: `${path}/README.md`,
        type: 'file',
        sizeBytes: 128,
        modifiedAt: formatNow(),
        extension: 'md',
        content: `# ${name}\n\nPinned working folder in FolderDock.`,
      },
    ],
  };
  const next = [...tree, newNode];
  saveVirtualFs(next);
  return next;
}

export function insertChildNode(
  tree: VirtualFsNode[],
  parentPath: string,
  child: Omit<VirtualFsNode, 'id' | 'modifiedAt' | 'path'>,
): VirtualFsNode[] {
  const fullPath = `${parentPath}/${child.name}`;
  const created: VirtualFsNode = {
    ...child,
    id: `node-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    path: fullPath,
    modifiedAt: formatNow(),
    children: child.type === 'folder' ? [] : undefined,
  };

  const mapNodes = (list: VirtualFsNode[]): VirtualFsNode[] =>
    list.map((node) => {
      if (node.path === parentPath && node.type === 'folder') {
        const existing = node.children ?? [];
        if (existing.some((c) => c.name === child.name)) return node;
        return {
          ...node,
          modifiedAt: formatNow(),
          children: [...existing, created],
        };
      }
      if (node.children) {
        return { ...node, children: mapNodes(node.children) };
      }
      return node;
    });

  const next = mapNodes(tree);
  saveVirtualFs(next);
  return next;
}

export function deleteNodeByPath(tree: VirtualFsNode[], targetPath: string): VirtualFsNode[] {
  const filterNodes = (list: VirtualFsNode[]): VirtualFsNode[] =>
    list
      .filter((node) => node.path !== targetPath)
      .map((node) =>
        node.children ? { ...node, children: filterNodes(node.children) } : node,
      );

  const next = filterNodes(tree);
  saveVirtualFs(next);
  return next;
}

export function renameNodeByPath(
  tree: VirtualFsNode[],
  targetPath: string,
  newName: string,
): VirtualFsNode[] {
  const cleanName = newName.trim();
  if (!cleanName) return tree;

  const rewritePaths = (node: VirtualFsNode, newPath: string): VirtualFsNode => ({
    ...node,
    name: newPath.split('/').pop() || node.name,
    path: newPath,
    modifiedAt: formatNow(),
    children: node.children?.map((c) => rewritePaths(c, `${newPath}/${c.name}`)),
  });

  const walk = (list: VirtualFsNode[]): VirtualFsNode[] =>
    list.map((node) => {
      if (node.path === targetPath) {
        const parts = targetPath.split('/');
        parts[parts.length - 1] = cleanName;
        return rewritePaths(node, parts.join('/'));
      }
      if (node.children) {
        return { ...node, children: walk(node.children) };
      }
      return node;
    });

  const next = walk(tree);
  saveVirtualFs(next);
  return next;
}

export function sortAndFilterChildren(
  children: VirtualFsNode[],
  query: string,
  sortField: SortField,
  showHidden = false,
): VirtualFsNode[] {
  const needle = query.trim().toLowerCase();
  const visible = showHidden
    ? children
    : children.filter((item) => !item.name.startsWith('.'));
  const filtered = needle
    ? visible.filter((item) => item.name.toLowerCase().includes(needle))
    : [...visible];

  return filtered.sort((a, b) => {
    if (a.type !== b.type) {
      return a.type === 'folder' ? -1 : 1;
    }
    if (sortField === 'size') {
      return b.sizeBytes - a.sizeBytes;
    }
    if (sortField === 'modified') {
      return b.modifiedAt.localeCompare(a.modifiedAt);
    }
    return a.name.toLowerCase().localeCompare(b.name.toLowerCase());
  });
}

export function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}

function formatNow(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d} ${hh}:${mm}`;
}
