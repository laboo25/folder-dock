export const APP_META = {
  name: 'FolderDock',
  version: '0.1.10',
  stage: 'Alpha',
  versionScheme: 'major-update.new-feature.fix-bug',
  rustCratePath: 'folderdock/',
  simulationNotice: 'Interactive React simulation · Native Rust app lives in folderdock/',
  wallpaperPath: '/src/assets/images/minimal_desktop_wallpaper_1797338139215.jpg',
} as const;

export interface RustModuleSpec {
  path: string;
  role: string;
  description: string;
}

export const RUST_MODULE_REGISTRY: RustModuleSpec[] = [
  {
    path: 'folderdock/Cargo.toml',
    role: 'Manifest & Version',
    description: 'Defines v0.1.10 and 100% free open-source crates (eframe, egui, rfd, serde, dirs, open, tray-icon).',
  },
  {
    path: 'folderdock/src/main.rs',
    role: 'Headless Dock Host',
    description: 'Borderless, transparent, taskbar-hidden AlwaysOnTop dock with adaptive width and tray events.',
  },
  {
    path: 'folderdock/src/tray.rs',
    role: 'System Tray Controller',
    description: 'Places FolderDock icon in the Windows System Tray with Show/Hide, Add Folder, and Quit controls.',
  },
  {
    path: 'folderdock/src/theme.rs',
    role: 'Global Styling',
    description: 'Centralized ThemeTokens for transparent dock/popup frames, hairline borders, and accent colors.',
  },
  {
    path: 'folderdock/src/registry/folder_registry.rs',
    role: 'Folder Registry',
    description: 'Persists pinned working folders to local portable data beside the exe or OS config directory.',
  },
  {
    path: 'folderdock/src/bar/dock_bar.rs',
    role: 'Floating Dock Bar',
    description: 'Vector-icon dock tiles with adaptive bar width, drag grip, edge switcher, and hide-to-tray.',
  },
  {
    path: 'folderdock/src/explorer/popup_window.rs',
    role: 'Inline Dock Explorer',
    description: 'Built-in explorer matching the exact dock width/height with directory traversal and file preview.',
  },
];

export interface AlphaPhaseItem {
  id: string;
  title: string;
  summary: string;
  completed: boolean;
}

export const ALPHA_PHASES: AlphaPhaseItem[] = [
  {
    id: 'phase-1',
    title: '01. Core Dock Bar & Folder Registry',
    summary: 'Separated Rust codebase in folderdock/ with persistent JSON working folder registry and global theme tokens.',
    completed: true,
  },
  {
    id: 'phase-2',
    title: '02. Relative Popup Built-in Explorer',
    summary: 'Anchored popup window relative to clicked bar folder with native traversal, breadcrumbs, and sorting.',
    completed: true,
  },
  {
    id: 'phase-3',
    title: '03. File Operations & Interactive Simulation',
    summary: 'Create folders, inspect text/code previews, and validate workflows in the separated React simulation.',
    completed: true,
  },
  {
    id: 'phase-4',
    title: '04. Automated GitHub Release Pipeline',
    summary: `Windows-only single-job Rust release build (Portable EXE, Portable ZIP, Setup EXE) auto-published to GitHub Releases as v${'0.1.10'}.`,
    completed: true,
  },
];

export const RELEASE_ARTIFACTS = [
  {
    platform: 'Windows Portable EXE (x86_64)',
    filename: `FolderDock-v${APP_META.version}-windows-x86_64-portable.exe`,
    toolchain: 'eframe + win32 (portable data beside exe)',
  },
  {
    platform: 'Windows Portable ZIP (x86_64)',
    filename: `FolderDock-v${APP_META.version}-windows-x86_64-portable.zip`,
    toolchain: 'eframe + win32 + folderdock.portable',
  },
  {
    platform: 'Windows Setup Installer (x86_64)',
    filename: `FolderDock-v${APP_META.version}-windows-x86_64-setup.exe`,
    toolchain: 'Inno Setup 6 (User PATH + Shortcuts)',
  },
];
