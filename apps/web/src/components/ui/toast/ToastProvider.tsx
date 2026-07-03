"use client";

import Alert from "@/components/ui/alert/Alert";
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

type ToastVariant = "success" | "error";

type ToastMessage = {
  id: number;
  variant: ToastVariant;
  title: string;
  message: string;
};

type ToastContextValue = {
  showToast: (toast: Omit<ToastMessage, "id">) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }

    if (clearTimerRef.current) {
      clearTimeout(clearTimerRef.current);
      clearTimerRef.current = null;
    }
  }, []);

  const showToast = useCallback(
    (nextToast: Omit<ToastMessage, "id">) => {
      clearTimers();
      setToast({ ...nextToast, id: Date.now() });
      setIsVisible(true);

      closeTimerRef.current = setTimeout(() => {
        setIsVisible(false);
        clearTimerRef.current = setTimeout(() => setToast(null), 250);
      }, 2000);
    },
    [clearTimers],
  );

  useEffect(() => clearTimers, [clearTimers]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        className={`pointer-events-none fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-1/2 z-99999 w-[calc(100%-1.5rem)] max-w-[460px] -translate-x-1/2 transition-all duration-250 ease-out sm:bottom-6 sm:w-[calc(100%-2rem)] ${
          toast && isVisible
            ? "translate-y-0 opacity-100"
            : "translate-y-8 opacity-0"
        }`}
        aria-live="polite"
        aria-atomic="true"
      >
        {toast && (
          <Alert
            variant={toast.variant}
            title={toast.title}
            message={toast.message}
            showLink={false}
          />
        )}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used within ToastProvider");
  }

  return context;
}
