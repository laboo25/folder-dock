# FolderDock (`v0.1.12` — Alpha)

FolderDock is a lightweight, 100% free and open-source Rust desktop productivity bar built with `eframe`/`egui`. Pin your working project folders onto a persistent dock bar and click any folder to open a relative popup file explorer right beside it.

## Module & Registry Architecture

- `src/version.rs` — Single-source version constants synced with `Cargo.toml` (`major.feature.fix`).
- `src/theme.rs` — Global styling tokens (`ThemeTokens`) for surfaces, borders, typography, and accents.
- `src/registry/folder_registry.rs` — Persistent JSON registry storing pinned working folders and bar placement.
- `src/bar/dock_bar.rs` — Floating dock bar rendering pinned folders, native folder picker (`rfd`), and context-menu reordering.
- `src/explorer/fs_scanner.rs` & `popup_window.rs` — Built-in relative popup explorer with directory traversal, sorting, search filtering, inline folder creation, and text file preview.
- `src/components/reusable.rs` — Shared UI button, badge, and search widgets.

## Build & Run Locally

```bash
cd folderdock
cargo run --release
```

## Versioning Convention

`major-update.new-feature.fix-bug` (currently `0.1.0`).
