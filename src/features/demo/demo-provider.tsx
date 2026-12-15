"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, CircleAlert, X } from "lucide-react";
import { initialState, upgradeCommunity } from "@/data/community";
import { storedStateSchema } from "@/lib/validation";
import type { DemoState, DemoUser, SavedType } from "@/types/domain";

export const STORAGE_KEY = "xeoi.frontend.v1";
type DemoContextValue = {
  state: DemoState;
  setState: Dispatch<SetStateAction<DemoState>>;
  user: DemoUser | undefined;
  ready: boolean;
  storageError: string;
  notify: (message: string, error?: boolean) => void;
  requireUser: () => boolean;
  toggleSaved: (type: SavedType, contentId: string) => void;
  isSaved: (type: SavedType, contentId: string) => boolean;
  reset: () => void;
};
const DemoContext = createContext<DemoContextValue | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(initialState);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState("");
  const [toast, setToast] = useState<{
    message: string;
    error: boolean;
  } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const router = useRouter();
  const notify = useCallback((message: string, error = false) => {
    setToast({ message, error });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 4500);
  }, []);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = storedStateSchema.parse(JSON.parse(stored));
        setState(upgradeCommunity(parsed));
      }
    } catch {
      setStorageError(
        "Không đọc được dữ liệu đã lưu. Bạn có thể tiếp tục trải nghiệm hoặc đặt lại bản demo trong trang Cá nhân.",
      );
    }
    setReady(true);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  useEffect(() => {
    if (!ready || storageError) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      setStorageError(
        "Trình duyệt không lưu được thay đổi. Hãy kiểm tra dung lượng hoặc quyền lưu trữ; dữ liệu hiện tại vẫn còn trong phiên này.",
      );
    }
  }, [state, ready, storageError]);

  const user = state.users.find((item) => item.id === state.userId);
  const requireUser = () => {
    if (user) return true;
    notify("Đăng nhập demo để tiếp tục thao tác này.");
    router.push(
      `/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`,
    );
    return false;
  };
  const isSaved = (type: SavedType, contentId: string) =>
    state.saved.some(
      (saved) =>
        saved.userId === user?.id &&
        saved.type === type &&
        saved.contentId === contentId,
    );
  const toggleSaved = (type: SavedType, contentId: string) => {
    if (!requireUser()) return;
    const exists = isSaved(type, contentId);
    setState((current) => ({
      ...current,
      saved: exists
        ? current.saved.filter(
            (saved) =>
              !(
                saved.userId === user!.id &&
                saved.type === type &&
                saved.contentId === contentId
              ),
          )
        : [...current.saved, { userId: user!.id, type, contentId }],
    }));
    notify(exists ? "Đã bỏ lưu nội dung." : "Đã thêm vào nội dung đã lưu.");
  };
  const reset = () => {
    setState(structuredClone(initialState));
    setStorageError("");
    try {
      localStorage.removeItem(STORAGE_KEY);
      for (let index = localStorage.length - 1; index >= 0; index--) {
        const key = localStorage.key(index);
        if (key?.startsWith("xeoi.chat.v1.")) localStorage.removeItem(key);
      }
      sessionStorage.removeItem("xeoi.chat.incident");
    } catch {
      /* The in-memory reset still works when storage is unavailable. */
    }
    notify("Đã đặt lại dữ liệu demo trên trình duyệt này.");
    router.push("/");
  };

  return (
    <DemoContext.Provider
      value={{
        state,
        setState,
        user,
        ready,
        storageError,
        notify,
        requireUser,
        toggleSaved,
        isSaved,
        reset,
      }}
    >
      {children}
      {toast && (
        <div
          className={`app-toast ${toast.error ? "error" : ""}`}
          role={toast.error ? "alert" : "status"}
        >
          {toast.error ? <CircleAlert size={20} /> : <CheckCircle2 size={20} />}
          <span>{toast.message}</span>
          <button
            className="icon-button"
            onClick={() => setToast(null)}
            aria-label="Đóng thông báo"
          >
            <X size={16} />
          </button>
        </div>
      )}
    </DemoContext.Provider>
  );
}
export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) throw new Error("useDemo requires DemoProvider");
  return context;
}
