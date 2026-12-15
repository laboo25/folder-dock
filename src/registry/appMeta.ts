export const APP_META = {
  name: 'FolderDock',
  version: '0.1.3',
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
    description: 'Defines v0.1.0 and 100% free open-source crates (eframe, egui, rfd, serde, dirs, open).',
  },
  {
    path: 'folderdock/src/version.rs',
    role: 'Version Registry',
    description: 'Single-source version constants synced directly from Cargo.toml.',
  },
  {
    path: 'folderdock/src/theme.rs',
    role: 'Global Styling',
    description: 'Centralized ThemeTokens for dark slate surfaces, hairline borders, and accent colors.',
  },
  {
    path: 'folderdock/src/registry/folder_registry.rs',
    role: 'Folder Registry',
    description: 'Persists pinned working folders and bar edge config to ~/.config/folderdock/registry.json.',
  },
  {
    path: 'folderdock/src/bar/dock_bar.rs',
    role: 'Productivity Bar',
    description: 'Renders pinned working folders, native folder picker trigger, and reorder context menu.',
  },
  {
    path: 'folderdock/src/explorer/fs_scanner.rs',
    role: 'Filesystem Scanner',
    description: 'Reads local directories with directory-first sorting, filtering, and size formatting.',
  },
  {
    path: 'folderdock/src/explorer/popup_window.rs',
    role: 'Relative Explorer Popup',
    description: 'Positions our built-in explorer relative to the clicked folder rect with history & file preview.',
  },
  {
    path: 'folderdock/src/components/reusable.rs',
    role: 'Reusable Widgets',
    description: 'Shared action_button, icon_badge_button, and search_input widgets.',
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
    summary: `Cross-platform Rust release builds (Portable EXE, Setup EXE, Linux/macOS archives) auto-published to GitHub Releases as v${'0.1.3'}.`,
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
  {
    platform: 'Linux (x86_64)',
    filename: `FolderDock-v${APP_META.version}-linux-x86_64.tar.gz`,
    toolchain: 'eframe + gtk3',
  },
  {
    platform: 'macOS (Universal)',
    filename: `FolderDock-v${APP_META.version}-macos-x86_64.tar.gz`,
    toolchain: 'eframe + cocoa',
  },
];
