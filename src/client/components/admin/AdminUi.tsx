import { CheckCircle2, AlertTriangle, X } from "lucide-react";
import { createContext, type ReactNode, useCallback, useContext, useState } from "react";

interface ToastItem {
  id: string;
  type: "success" | "error";
  message: string;
}

interface ToastContextValue {
  notify: (type: "success" | "error", message: string) => void;
}

const ToastContext = createContext<ToastContextValue>({ notify: () => {} });

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const notify = useCallback((type: "success" | "error", message: string) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div
        aria-live="polite"
        className="fixed right-4 top-4 z-50 flex w-full max-w-sm flex-col gap-2"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-start gap-2.5 rounded-xl border-2 px-4 py-3 text-sm shadow-[4px_4px_0_#FFC928] ${
              toast.type === "success"
                ? "border-[#1C1D20] bg-[#F2F4F1] text-[#1C1D20]"
                : "border-red-900 bg-[#FFF1EF] text-[#7A1C1C]"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1C1D20]" />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#7A1C1C]" />
            )}
            <span className="flex-1">{toast.message}</span>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((item) => item.id !== toast.id))}
              aria-label="Dismiss notification"
              className="cursor-pointer opacity-70 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Delete",
  onConfirm,
  onCancel,
  busy = false,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  busy?: boolean;
}) {
  if (!open) return null;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1D20]/65 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-2xl border-2 border-[#1C1D20] bg-[#F2F4F1] p-6 shadow-[6px_8px_0_#FFC928]">
        <h3 className="font-display text-2xl font-bold text-[#1C1D20]">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#525760]">{message}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="cursor-pointer rounded-xl border border-[#1C1D20] bg-[#E6E9E4] px-4 py-2 text-sm font-medium text-[#1C1D20] hover:bg-[#FFC928]/35"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="cursor-pointer rounded-xl border border-[#1C1D20] bg-[#1C1D20] px-4 py-2 text-sm font-medium text-[#F2F4F1] hover:bg-[#2E3036] disabled:opacity-60"
          >
            {busy ? "Deleting..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
