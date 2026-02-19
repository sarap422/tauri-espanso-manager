// トースト通知コンポーネント
import { useEffect } from "react";
import type { Toast as ToastType } from "../types/snippet";
import { theme } from "../styles/theme";

// fadeIn keyframes をグローバルに1回だけ注入
let keyframesInjected = false;
function injectKeyframes() {
  if (keyframesInjected) return;
  const style = document.createElement("style");
  style.textContent = `@keyframes fadeIn { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }`;
  document.head.appendChild(style);
  keyframesInjected = true;
}

interface Props {
  toast: ToastType | null;
}

export function Toast({ toast }: Props) {
  useEffect(() => {
    injectKeyframes();
  }, []);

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
