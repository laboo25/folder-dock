# FolderDock — Alpha Version Roadmap (`v0.1.12`)

Versioning follows `major-update.new-feature.fix-bug`.

## Alpha Phases

- [x] **Phase 1: Core Dock Bar & Folder Registry**
  - Separated native Rust application under `folderdock/` using free open-source `eframe` + `egui` + `rfd`.
  - Registry-based architecture (`src/registry/folder_registry.rs`) persisting pinned working folders in local JSON config.
  - Global styling module (`src/theme.rs`) and reusable UI widgets (`src/components/reusable.rs`).

- [x] **Phase 2: Relative Popup Built-in Explorer**
  - Clicking any folder on the productivity bar opens a dedicated popup explorer anchored relative to that folder's button position.
  - Built-in Rust filesystem scanner (`src/explorer/fs_scanner.rs`) with directory-first sorting, breadcrumb/up/back/forward navigation, and live search filtering.

- [x] **Phase 3: File Operations & Workspace Simulation**
  - Inline folder creation, quick file preview pane, and native OS fallback trigger (`open::that`).
  - Interactive React browser simulation (`src/`) strictly separated as a preview layer mirroring the Rust architecture.

- [x] **Phase 4: Automated Versioned Release Pipeline**
  - GitHub Actions workflow (`.github/workflows/release.yml`) using a single Windows job reading the exact version from `folderdock/Cargo.toml` and auto-publishing `FolderDock-v0.1.12-windows-x86_64` Portable `.exe`, Portable `.zip`, and Setup `.exe` on build success.

---

### Transition Notice
All Alpha phases (1–4) are now implemented in `v0.1.12`. You are ready to proceed to **`beta-version.md`** (`v0.2.0`) when you want to begin Beta enhancements.
