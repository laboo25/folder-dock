import { CheckCircle2, FileCode2, Package, Terminal, X } from 'lucide-react';
import {
  ALPHA_PHASES,
  APP_META,
  RELEASE_ARTIFACTS,
  RUST_MODULE_REGISTRY,
} from '@/src/registry/appMeta';

export type DrawerSection = 'rust-source' | 'alpha-roadmap' | 'release-pipeline' | null;

interface ProjectDrawerProps {
  section: DrawerSection;
  onClose: () => void;
}

export function ProjectDrawer({ section, onClose }: ProjectDrawerProps) {
  if (!section) return null;

  const title =
    section === 'rust-source'
      ? 'Rust Desktop Architecture'
      : section === 'alpha-roadmap'
        ? 'Alpha Roadmap & Beta Transition'
        : 'GitHub Release Pipeline';

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-[2px]">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <aside
        className="relative z-10 w-full max-w-xl h-full explorer-surface border-l border-white/12 flex flex-col"
        aria-label={title}
      >
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-white/[0.08]">
          <div>
            <h2 className="font-display text-base font-semibold text-[#f8fafc]">
              {title}
            </h2>
            <p className="text-xs text-[#9fb0c6] mt-0.5">
              {APP_META.name} · v{APP_META.version} · {APP_META.stage}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-[#9fb0c6] hover:text-[#f8fafc] hover:bg-white/[0.07] cursor-pointer shrink-0 transition-colors"
          >
            <X className="w-4 h-4" strokeWidth={1.9} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto explorer-scroll p-6 space-y-6">
          {section === 'rust-source' && (
            <>
              <div className="space-y-1.5">
                <h3 className="text-sm font-medium text-[#f1f5f9]">
                  Separated Native Codebase in {APP_META.rustCratePath}
                </h3>
                <p className="text-xs text-[#9fb0c6] leading-relaxed">
                  The React UI is strictly a browser simulation. All production desktop
                  binaries are compiled from pure, free, open-source Rust modules inside{' '}
                  <span className="font-mono-tabular text-[#cbd5e1]">folderdock/</span>.
                </p>
              </div>

              <div className="divide-y divide-white/[0.07] border border-white/10 rounded-xl overflow-hidden bg-[#0e131b]">
                {RUST_MODULE_REGISTRY.map((mod) => (
                  <div key={mod.path} className="p-3.5 flex items-start gap-3">
                    <FileCode2 className="w-4 h-4 text-[#7dd3fc] mt-0.5 shrink-0" strokeWidth={1.75} />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono-tabular text-xs font-medium text-[#f1f5f9] truncate">
                          {mod.path}
                        </span>
                        <span className="text-[11px] text-[#6c7d96] shrink-0">
                          {mod.role}
                        </span>
                      </div>
                      <p className="text-xs text-[#9fb0c6]">{mod.description}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-[#0e131b] border border-white/10 space-y-2">
                <div className="flex items-center gap-2 text-xs font-medium text-[#f1f5f9]">
                  <Terminal className="w-3.5 h-3.5 text-[#60a5fa]" strokeWidth={1.8} />
                  <span>Run Native Rust App</span>
                </div>
                <pre className="font-mono-tabular text-xs text-[#cbd5e1] overflow-x-auto">
                  {`cd folderdock\ncargo run --release`}
                </pre>
              </div>
            </>
          )}

          {section === 'alpha-roadmap' && (
            <>
              <div className="p-4 rounded-xl bg-[#22c55e]/10 border border-[#22c55e]/30 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#86efac]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.9} />
                  <span>All Alpha Phases Complete — Ready for Beta</span>
                </div>
                <p className="text-xs text-[#cbd5e1] leading-relaxed">
                  Every phase in{' '}
                  <span className="font-mono-tabular">alpha-version.md</span> is
                  implemented for v{APP_META.version}. You can now proceed to{' '}
                  <span className="font-mono-tabular">beta-version.md</span> (v0.2.0)
                  for global hotkeys, multi-workspace profiles, and system tray enhancements.
                </p>
              </div>

              <div className="divide-y divide-white/[0.07] border border-white/10 rounded-xl bg-[#0e131b]">
                {ALPHA_PHASES.map((phase) => (
                  <div key={phase.id} className="p-4 flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-[#22c55e] mt-0.5 shrink-0" strokeWidth={1.8} />
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-[#f1f5f9]">{phase.title}</p>
                      <p className="text-xs text-[#9fb0c6] leading-relaxed">
                        {phase.summary}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {section === 'release-pipeline' && (
            <>
              <div className="space-y-1.5">
                <h3 className="text-sm font-medium text-[#f1f5f9]">
                  Automatic Versioned GitHub Releases
                </h3>
                <p className="text-xs text-[#9fb0c6] leading-relaxed">
                  Defined in{' '}
                  <span className="font-mono-tabular text-[#cbd5e1]">
                    .github/workflows/release.yml
                  </span>
                  . On every push to <span className="font-mono-tabular">main</span>,
                  GitHub Actions extracts the version from{' '}
                  <span className="font-mono-tabular">folderdock/Cargo.toml</span>,
                  builds native binaries, and automatically publishes the Latest GitHub Release.
                </p>
              </div>

              <div className="divide-y divide-white/[0.07] border border-white/10 rounded-xl bg-[#0e131b]">
                {RELEASE_ARTIFACTS.map((item) => (
                  <div
                    key={item.platform}
                    className="p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <Package className="w-4 h-4 text-[#60a5fa] mt-0.5 shrink-0" strokeWidth={1.75} />
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#f1f5f9] truncate">
                          {item.filename}
                        </p>
                        <p className="text-[11px] text-[#6c7d96] mt-0.5">
                          {item.platform} · {item.toolchain}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono-tabular text-[11px] text-[#9fb0c6] shrink-0">
                      v{APP_META.version}
                    </span>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-[#0e131b] border border-white/10 space-y-1">
                <p className="text-xs font-medium text-[#f1f5f9]">
                  Version Bump Convention
                </p>
                <p className="font-mono-tabular text-xs text-[#9fb0c6]">
                  {APP_META.versionScheme}
                </p>
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
