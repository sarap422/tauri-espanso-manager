// トースト通知コンポーネント
import type { Toast as ToastType } from "../types/snippet";
import { theme } from "../styles/theme";

interface Props {
  toast: ToastType | null;
}

export function Toast({ toast }: Props) {
  if (!toast) return null;

  const bgColor = theme.toast[toast.type];

  return (
    <div
      style={{
        position: "fixed",
        top: 12,
        right: 12,
        padding: "10px 18px",
        borderRadius: 6,
        backgroundColor: bgColor,
        color: "#fff",
        fontSize: 13,
        fontFamily: theme.font.mono,
        zIndex: 9999,
        boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
        animation: "fadeIn 0.15s ease-out",
      }}
    >
      {toast.message}
    </div>
  );
}
