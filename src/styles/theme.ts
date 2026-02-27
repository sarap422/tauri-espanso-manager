// テーマ定数（ダークテーマ）

export const theme = {
  bg: {
    primary: "#0d0f17",
    secondary: "#141621",
    tertiary: "#1a1d2e",
    hover: "#1e2235",
    selected: "#252940",
  },
  text: {
    primary: "#e0e0e0",
    secondary: "#8a8fa0",
    muted: "#5a5f70",
  },
  border: {
    default: "#2a2d3e",
    focus: "#4a5568",
  },
  accent: {
    blue: "#5b9bd5",
    green: "#4caf50",
    orange: "#ff9800",
    red: "#f44336",
  },
  toast: {
    success: "#2e7d32",
    warning: "#e65100",
    error: "#c62828",
  },
  font: {
    mono: '"SF Mono", "Fira Code", "IBM Plex Mono", "Cascadia Code", monospace',
  },
  layout: {
    listWidth: 380,
    headerHeight: 48,
    minWidth: 900,
    minHeight: 600,
  },
} as const;
