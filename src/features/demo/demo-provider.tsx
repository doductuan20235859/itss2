"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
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

type DemoSnapshot = {
  state: DemoState;
  ready: boolean;
  storageError: string;
};

const SERVER_SNAPSHOT: DemoSnapshot = {
  state: initialState,
  ready: false,
  storageError: "",
};

const CORRUPT_STORAGE_MSG =
  "Không đọc được dữ liệu đã lưu. Bạn có thể tiếp tục trải nghiệm hoặc đặt lại bản demo trong trang Cá nhân.";
const QUOTA_STORAGE_MSG =
  "Trình duyệt không lưu được thay đổi. Hãy kiểm tra dung lượng hoặc quyền lưu trữ; dữ liệu hiện tại vẫn còn trong phiên này.";

function createDemoStore() {
  let snapshot: DemoSnapshot = SERVER_SNAPSHOT;
  let hydrated = false;
  const listeners = new Set<() => void>();

  const emit = () => {
    for (const listener of listeners) listener();
  };

  const hydrate = () => {
    if (hydrated || typeof window === "undefined") return;
    hydrated = true;
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = storedStateSchema.parse(JSON.parse(stored));
        const upgraded = upgradeCommunity(parsed);
        if (parsed.version !== upgraded.version) {
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(upgraded));
          } catch {
            /* Keep upgraded state in memory if writing fails. */
          }
        }
        snapshot = { state: upgraded, ready: true, storageError: "" };
        return;
      }
      snapshot = { state: initialState, ready: true, storageError: "" };
    } catch {
      snapshot = {
        state: initialState,
        ready: true,
        storageError: CORRUPT_STORAGE_MSG,
      };
    }
  };

  return {
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot: () => {
      hydrate();
      return snapshot;
    },
    getServerSnapshot: () => SERVER_SNAPSHOT,
    setState: (action: SetStateAction<DemoState>) => {
      hydrate();
      const nextState =
        typeof action === "function" ? action(snapshot.state) : action;
      let nextError = snapshot.storageError;
      if (!nextError) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
        } catch {
          nextError = QUOTA_STORAGE_MSG;
        }
      }
      snapshot = { state: nextState, ready: true, storageError: nextError };
      emit();
    },
    reset: () => {
      hydrated = true;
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
      snapshot = {
        state: structuredClone(initialState),
        ready: true,
        storageError: "",
      };
      emit();
    },
  };
}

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
  const [store] = useState(createDemoStore);
  const { state, ready, storageError } = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot,
  );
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

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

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
    store.setState((current) => ({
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
    store.reset();
    notify("Đã đặt lại dữ liệu demo trên trình duyệt này.");
    router.push("/");
  };

  return (
    <DemoContext.Provider
      value={{
        state,
        setState: store.setState,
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
