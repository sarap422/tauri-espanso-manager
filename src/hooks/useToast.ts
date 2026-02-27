// トースト通知の状態管理
import { useState, useCallback, useRef, useEffect } from "react";
import type { Toast } from "../types/snippet";

interface UseToastReturn {
  toast: Toast | null;
  showToast: (message: string, type: Toast["type"]) => void;
}

export function useToast(): UseToastReturn {
  const [toast, setToast] = useState<Toast | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // unmount 時にタイマーをクリア（メモリリーク防止）
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((message: string, type: Toast["type"]) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    setToast({ message, type });
    timerRef.current = setTimeout(() => {
      setToast(null);
      timerRef.current = null;
    }, 2200);
  }, []);

  return { toast, showToast };
}
