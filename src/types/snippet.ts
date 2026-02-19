export interface Snippet {
  trigger: string;
  replace: string;
}

export interface Category {
  label: string;
  color: string;
  icon: string;
}

export type SortOrder = "none" | "asc" | "desc";

export interface Toast {
  message: string;
  type: "success" | "warning" | "error";
}

export interface AppSettings {
  baseYmlPath: string | null;
  autostartEnabled: boolean;
  espansoAutostart: boolean;
  espansoPath: string | null;
}
