export type FolderAccent = 'cobalt' | 'amber' | 'emerald' | 'crimson';
export type BarEdge = 'top' | 'bottom' | 'left';

export interface PinnedWorkingFolder {
  id: string;
  label: string;
  path: string;
  accent: FolderAccent;
  iconKey: 'code' | 'briefcase' | 'palette' | 'book' | 'folder';
}

export interface DockBarConfig {
  edge: BarEdge;
  compactLabels: boolean;
  folders: PinnedWorkingFolder[];
}

const DEFAULT_CONFIG: DockBarConfig = {
  edge: 'top',
  compactLabels: false,
  folders: [
    {
      id: 'fld-folderdock',
      label: 'folderdock',
      path: '~/Projects/folderdock',
      accent: 'cobalt',
      iconKey: 'code',
    },
    {
      id: 'fld-northstar',
      label: 'northstar-api',
      path: '~/Work/northstar-api',
      accent: 'emerald',
      iconKey: 'briefcase',
    },
    {
      id: 'fld-design',
      label: 'design-tokens',
      path: '~/Studio/design-tokens',
      accent: 'amber',
      iconKey: 'palette',
    },
    {
      id: 'fld-research',
      label: 'research-vault',
      path: '~/Documents/research-vault',
      accent: 'crimson',
      iconKey: 'book',
    },
  ],
};

const BAR_STORAGE_KEY = 'folderdock_bar_registry_v0_1_0';

export function loadDockBarConfig(): DockBarConfig {
  try {
    const raw = localStorage.getItem(BAR_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DockBarConfig;
      if (parsed && Array.isArray(parsed.folders)) {
        return parsed;
      }
    }
  } catch {
    // Use default config
  }
  return structuredClone(DEFAULT_CONFIG);
}

export function saveDockBarConfig(config: DockBarConfig): void {
  try {
    localStorage.setItem(BAR_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage errors
  }
}

export function getAccentHex(accent: FolderAccent): string {
  switch (accent) {
    case 'amber':
      return '#f59e0b';
    case 'emerald':
      return '#16a34a';
    case 'crimson':
      return '#dc2626';
    case 'cobalt':
    default:
      return '#3b82f6';
  }
}
