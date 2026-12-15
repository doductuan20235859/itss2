"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  AlertTriangle,
  BookOpen,
  Bot,
  Check,
  Clipboard,
  Home,
  LoaderCircle,
  MessageCircle,
  NotebookPen,
  Plus,
  RotateCcw,
  Send,
  ShieldCheck,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import { Breadcrumb } from "@/components/shared/common";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useDemo } from "@/features/demo/demo-provider";
import { symptoms } from "@/data/knowledge";
import {
  CHAT_STORAGE_PREFIX,
  chatAnswerSchema,
  chatContextSchema,
  chatSessionsSchema,
  type ChatAnswer,
  type ChatContext,
  type ChatMessage,
  type ChatSession,
} from "@/lib/chat-contract";
import { makeId } from "@/lib/format";

const prompts = [
  "Xe đề không nổ, mình nên quan sát gì?",
  "Phanh kêu rít có đáng lo không?",
  "Làm sao hiểu tiền linh kiện và tiền công?",
  "Mình nên hỏi thợ những câu gì?",
];
function newSession(context?: ChatContext): ChatSession {
  return {
    id: makeId("chat"),
    title: "Cuộc trò chuyện mới",
    vehicle: "Chưa rõ",
    context,
    messages: [],
    updatedAt: new Date().toISOString(),
  };
}
function sameContext(a?: ChatContext, b?: ChatContext) {
  return a?.kind === b?.kind && a?.id === b?.id;
}

export function AssistantPage() {
  const params = useSearchParams();
  const { user, ready: demoReady, state: demoState, notify } = useDemo();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeId, setActiveId] = useState("");
  const [loadedKey, setLoadedKey] = useState("");
  const [storageError, setStorageError] = useState("");
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);
  const requestLock = useRef(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const latestMessageRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const contextToken = useRef("");
  const storageKey = `${CHAT_STORAGE_PREFIX}.${user?.id ?? "guest"}`;
  const parsed = chatContextSchema.safeParse({
    kind: params.get("kind"),
    id: params.get("id"),
  });
  const requestedContext = parsed.success ? parsed.data : undefined;
  const token = requestedContext
    ? `${requestedContext.kind}:${requestedContext.id}`
    : "";
  const active = sessions.find((s) => s.id === activeId) ?? sessions[0];
  const context = active?.context;
  const contextTitle =
    context?.kind === "symptom"
      ? symptoms.find((s) => s.id === context.id)?.title
      : context?.kind === "post"
        ? demoState.posts.find((p) => p.id === context.id)?.title
        : undefined;

  useEffect(() => {
    if (!demoReady) return;
    abort.current?.abort();
    requestLock.current = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Hydrate the external browser store when the signed-in account changes.
    setPending(false);
    setError("");
    let stored: ChatSession[] = [];
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) stored = chatSessionsSchema.parse(JSON.parse(raw));
      setStorageError("");
    } catch {
      setStorageError(
        "Không đọc được lịch sử cũ. Bạn vẫn có thể chat; hãy xóa lịch sử lỗi để bật lại lưu trữ.",
      );
    }
    if (!stored.length) stored = [newSession()];
    setSessions(stored);
    setActiveId(stored[0].id);
    setLoadedKey(storageKey);
    contextToken.current = "";
  }, [demoReady, storageKey]);
  useEffect(() => {
    if (loadedKey !== storageKey || !sessions.length || storageError) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(sessions));
    } catch {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- Surface an actual browser storage failure.
      setStorageError(
        "Trình duyệt chưa lưu được lịch sử. Hội thoại hiện tại vẫn dùng được trong phiên này.",
      );
    }
  }, [sessions, loadedKey, storageKey, storageError]);
  useEffect(() => {
    if (
      !token ||
      loadedKey !== storageKey ||
      !sessions.length ||
      contextToken.current === token
    )
      return;
    contextToken.current = token;
    const context = chatContextSchema.parse({
      kind: params.get("kind"),
      id: params.get("id"),
    });
    const existing = sessions.find((s) => sameContext(s.context, context));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Restore the conversation identified by the external route context.
    if (existing) setActiveId(existing.id);
    else {
      const session = newSession(context);
      setSessions((current) => [session, ...current].slice(0, 20));
      setActiveId(session.id);
    }
  }, [token, loadedKey, storageKey, sessions, params]);
  useEffect(
    () => () => {
      abort.current?.abort();
    },
    [],
  );
  useEffect(() => {
    const scrollEl = scrollRef.current;
    if (!scrollEl) return;
    const behavior: ScrollBehavior = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches
      ? "instant"
      : "smooth";
    if (pending || error) {
      scrollEl.scrollTo({ top: scrollEl.scrollHeight, behavior });
      return;
    }
    const lastMessage = active?.messages.at(-1);
    if (!lastMessage) return;
    if (lastMessage.role === "assistant" && latestMessageRef.current) {
      const top = Math.max(0, latestMessageRef.current.offsetTop - 16);
      scrollEl.scrollTo({ top, behavior });
      return;
    }
    scrollEl.scrollTo({ top: scrollEl.scrollHeight, behavior });
  }, [active?.messages, pending, error]);
  function updateSession(
    id: string,
    transform: (session: ChatSession) => ChatSession,
  ) {
    setSessions((current) =>
      current.map((s) => (s.id === id ? transform(s) : s)),
    );
  }
  function startNew() {
    if (pending) return;
    const s = newSession();
    setSessions((current) => [s, ...current].slice(0, 20));
    setActiveId(s.id);
    setInput("");
    setError("");
    setHistoryOpen(false);
    inputRef.current?.focus();
  }
  const clearError = useCallback(() => setError(""), []);
  async function send(text: string, retry = false) {
    const question = text.trim();
    if (
      !question ||
      question.length > 500 ||
      requestLock.current ||
      !active ||
      loadedKey !== storageKey
    )
      return;
    if (active.messages.length >= 78) {
      setError(
        "Cuộc trò chuyện đã dài. Hãy mở cuộc trò chuyện mới để tiếp tục.",
      );
      return;
    }
    requestLock.current = true;
    setPending(true);
    setError("");
    setInput("");
    const sessionId = active.id;
    const messages = retry
      ? active.messages
      : [
          ...active.messages,
          { id: makeId("message"), role: "user" as const, text: question },
        ];
    updateSession(sessionId, (s) => ({
      ...s,
      title: s.messages.length ? s.title : question.slice(0, 65),
      messages,
      updatedAt: new Date().toISOString(),
    }));
    const controller = new AbortController();
    abort.current = controller;
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          messages: messages
            .slice(-20)
            .map(({ role, text }) => ({ role, text })),
          vehicle: active.vehicle,
          context: active.context,
        }),
      });
      const payload = await response.json();
      if (!response.ok)
        throw new Error(
          typeof payload.error === "string"
            ? payload.error
            : "Chưa gửi được câu hỏi. Hãy thử lại.",
        );
      const answer = chatAnswerSchema.parse(payload);
      updateSession(sessionId, (s) => ({
        ...s,
        messages: [
          ...s.messages,
          {
            id: makeId("message"),
            role: "assistant",
            text: answer.reply,
            answer,
          },
        ],
        updatedAt: new Date().toISOString(),
      }));
    } catch (e) {
      if (!controller.signal.aborted)
        setError(
          e instanceof Error && e.name !== "ZodError"
            ? e.message
            : "Câu trả lời chưa hiển thị được. Hãy thử lại.",
        );
    } finally {
      if (abort.current === controller) {
        requestLock.current = false;
        setPending(false);
        abort.current = null;
        inputRef.current?.focus();
      }
    }
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    void send(input);
  }
  function selectSession(s: ChatSession) {
    if (pending) return;
    setActiveId(s.id);
    setHistoryOpen(false);
    setError("");
    setInput("");
  }
  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      notify("Đã sao chép câu hỏi cho thợ.");
      return true;
    } catch {
      notify("Chưa sao chép được. Bạn có thể chọn văn bản để sao chép.", true);
      return false;
    }
  }
  function incidentLink(message: ChatMessage) {
    const before = active!.messages.slice(0, active!.messages.indexOf(message));
    const description = before
      .filter((m) => m.role === "user")
      .map((m) => m.text)
      .join("\n")
      .slice(-3000);
    try {
      sessionStorage.setItem(
        "xeoi.chat.incident",
        JSON.stringify({
          title: active!.title,
          description,
          circumstance:
            "Ghi nhận từ cuộc trao đổi với Trợ lý AI. Loại xe: " +
            active!.vehicle,
          note: "Nội dung AI là tham khảo; chưa phải kết luận kiểm tra.",
          symptomId: message.answer?.symptomId,
        }),
      );
    } catch {
      notify(
        "Chưa chuyển được ghi chú. Bạn có thể sao chép mô tả để ghi nhận thủ công.",
        true,
      );
    }
  }
  const initialized = loadedKey === storageKey && !!active;
  return (
    <>
      <Breadcrumb items={[{ label: "Trợ lý AI" }]} />
      <div className="chat-heading">
        <div>
          <span className="chat-eyebrow">TRỢ LÝ XE ƠI</span>
          <h1>Cứ kể, mình cùng tìm hiểu.</h1>
          <p>
            Mô tả dấu hiệu bằng cách của bạn. Mình giúp tìm kiến thức để bạn chủ
            động hơn.
          </p>
        </div>
        <Link className="button button-secondary" href="/">
          <Home size={16} />
          Trang chủ
        </Link>
      </div>
      <div className="chat-layout">
        <aside
          className={`chat-history ${historyOpen ? "is-open" : ""}`}
          aria-label="Lịch sử hội thoại"
        >
          <div className="chat-history-heading">
            <strong>Chuyện xe của bạn</strong>
            <button
              className="icon-button chat-history-close"
              aria-label="Đóng lịch sử"
              onClick={() => setHistoryOpen(false)}
            >
              <X size={18} />
            </button>
          </div>
          <button
            className="button chat-new"
            onClick={startNew}
            disabled={!initialized || pending}
          >
            <Plus size={17} />
            Cuộc trò chuyện mới
          </button>
          <div className="chat-session-list">
            {sessions.map((s) => (
              <div
                className={`chat-session ${active?.id === s.id ? "selected" : ""}`}
                key={s.id}
              >
                <button
                  disabled={pending}
                  onClick={() => selectSession(s)}
                  title={s.title}
                >
                  <MessageCircle size={16} />
                  <span>{s.title}</span>
                </button>
                <button
                  className="icon-button"
                  disabled={pending}
                  onClick={() => setDeleteId(s.id)}
                  aria-label={`Xóa hội thoại ${s.title}`}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
          <div className="chat-history-note">
            <ShieldCheck size={18} />
            <p>
              Lịch sử lưu trên trình duyệt này, tối đa 20 cuộc trò chuyện. Nội
              dung gửi sẽ được chuyển đến Gemini để trả lời.
            </p>
          </div>
        </aside>
        <section className="chat-panel" aria-label="Hội thoại với Trợ lý AI">
          <header className="chat-panel-header">
            <span className="chat-bot-avatar">
              <Bot size={23} />
            </span>
            <div>
              <strong>Trợ lý Xe Ơi</strong>
              <small>Thông tin dễ hiểu, từ thư viện của bạn</small>
            </div>
            <button
              className="button button-secondary chat-mobile-history"
              onClick={() => setHistoryOpen((v) => !v)}
              aria-expanded={historyOpen}
            >
              <MessageCircle size={16} />
              Lịch sử
            </button>
          </header>
          {contextTitle && (
            <div className="chat-context">
              <BookOpen size={16} />
              <span>
                Đang tìm hiểu: <strong>{contextTitle}</strong>
              </span>
              <button
                className="icon-button"
                aria-label="Bỏ ngữ cảnh đang hỏi"
                disabled={pending}
                onClick={() =>
                  updateSession(active.id, (s) => ({
                    ...s,
                    context: undefined,
                  }))
                }
              >
                <X size={15} />
              </button>
            </div>
          )}
          {storageError && (
            <div className="chat-storage-error" role="alert">
              {storageError}
              <button
                onClick={() => {
                  try {
                    localStorage.removeItem(storageKey);
                    setStorageError("");
                  } catch {
                    notify("Trình duyệt vẫn đang chặn lưu trữ.", true);
                  }
                }}
              >
                Xóa lịch sử lỗi
              </button>
            </div>
          )}
          <div className="chat-scroll" ref={scrollRef} style={{ position: "relative" }}>
            {!initialized ? (
              <div className="chat-loading" role="status">
                <LoaderCircle size={22} className="chat-spinner" />
                Đang mở cuộc trò chuyện…
              </div>
            ) : !active.messages.length ? (
              <div className="chat-welcome">
                <span className="chat-welcome-symbol">
                  <Bot size={36} />
                </span>
                <h2>Xe đang có dấu hiệu gì?</h2>
                <p>
                  Không cần biết tên bộ phận. Bạn có thể kể xe kêu thế nào, đèn
                  báo gì hoặc chuyện xảy ra lúc nào.
                </p>
                <div className="chat-starter-grid">
                  {prompts.map((p) => (
                    <button
                      key={p}
                      disabled={pending}
                      onClick={() => void send(p)}
                    >
                      <MessageCircle size={17} />
                      {p}
                    </button>
                  ))}
                </div>
                <div className="chat-welcome-tip">
                  <ShieldCheck size={18} />
                  <span>
                    Nếu đang di chuyển, hãy dừng ở nơi an toàn trước khi chat.
                  </span>
                </div>
              </div>
            ) : (
              <div
                className="chat-messages"
                role="log"
                aria-live="polite"
                aria-relevant="additions"
                aria-label="Tin nhắn"
              >
                {active.messages.map((m, index) => (
                  <div
                    className={`chat-message ${m.role}`}
                    key={m.id}
                    ref={
                      index === active.messages.length - 1
                        ? latestMessageRef
                        : undefined
                    }
                  >
                    <span className="chat-message-avatar">
                      {m.role === "user" ? (
                        <UserRound size={18} />
                      ) : (
                        <Bot size={19} />
                      )}
                    </span>
                    <div className="chat-message-body">
                      <span className="chat-author">
                        {m.role === "user" ? "Bạn" : "Trợ lý Xe Ơi"}
                      </span>
                      {m.answer && m.answer.risk !== "notice" && (
                        <div
                          className={`chat-safety ${m.answer.risk}`}
                          role={
                            m.answer.risk === "danger" ? "alert" : undefined
                          }
                        >
                          <strong>
                            <AlertTriangle size={18} />
                            {m.answer.risk === "danger"
                              ? "Ưu tiên an toàn — dừng sử dụng xe"
                              : "Lưu ý trước khi quan sát"}
                          </strong>
                          {m.answer.actions.length > 0 && (
                            <ul>
                              {m.answer.actions.map((a, i) => (
                                <li key={i}>{a}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}
                      <p className="chat-message-text">{m.text}</p>
                      {m.answer && (
                        <AnswerExtras
                          answer={m.answer}
                          onCopy={copy}
                          onQuestion={(q) => void send(q)}
                          pending={pending}
                          onIncident={() => incidentLink(m)}
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
            {pending && (
              <div className="chat-thinking" role="status">
                <LoaderCircle size={17} className="chat-spinner" />
                Đang tìm thông tin phù hợp…
              </div>
            )}
            {error && (
              <div className="chat-request-error" role="alert">
                <AlertTriangle size={20} />
                <div>
                  <p>{error}</p>
                  <div>
                    <button
                      onClick={() => {
                        const last = active?.messages.at(-1);
                        if (last?.role === "user") void send(last.text, true);
                      }}
                      disabled={pending}
                    >
                      <RotateCcw size={15} />
                      Thử lại
                    </button>
                    <Link href="/symptoms">Tra cứu thư viện</Link>
                  </div>
                </div>
              </div>
            )}
          </div>
          <form className="chat-composer" onSubmit={submit}>
            <div className="chat-composer-top">
              <label htmlFor="chat-vehicle">Bạn đang đi xe</label>
              <select
                id="chat-vehicle"
                value={active?.vehicle ?? "Chưa rõ"}
                disabled={!initialized || pending}
                onChange={(e) =>
                  updateSession(active.id, (s) => ({
                    ...s,
                    vehicle: e.target.value as ChatSession["vehicle"],
                  }))
                }
              >
                {["Chưa rõ", "Xe số", "Xe tay ga", "Xe côn tay"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
              <span>{input.length}/500</span>
            </div>
            <div className="chat-input-wrap">
              <label className="sr-only" htmlFor="chat-input">
                Câu hỏi của bạn
              </label>
              <textarea
                ref={inputRef}
                id="chat-input"
                rows={2}
                maxLength={500}
                value={input}
                disabled={!initialized || pending}
                onChange={(e) => {
                  setInput(e.target.value);
                  clearError();
                }}
                onKeyDown={(e) => {
                  if (
                    e.key === "Enter" &&
                    !e.shiftKey &&
                    !e.nativeEvent.isComposing
                  ) {
                    e.preventDefault();
                    void send(input);
                  }
                }}
                placeholder="Ví dụ: Xe mình bấm đề chỉ nghe tạch tạch…"
              />
              <button
                type="submit"
                className="chat-send"
                disabled={!initialized || pending || !input.trim()}
                aria-label="Gửi câu hỏi"
              >
                {pending ? (
                  <LoaderCircle size={20} className="chat-spinner" />
                ) : (
                  <Send size={20} />
                )}
              </button>
            </div>
            <p className="chat-disclaimer">
              AI có thể sai. Nội dung giúp tham khảo, không thay thế kiểm tra
              trực tiếp hoặc xác nhận xe an toàn.
            </p>
          </form>
        </section>
      </div>
      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(v) => {
          if (!v) setDeleteId(null);
        }}
        title="Xóa cuộc trò chuyện?"
        description="Nội dung sẽ bị xóa khỏi lịch sử trên trình duyệt này."
        confirmLabel="Xóa hội thoại"
        destructive
        onConfirm={() => {
          const remaining = sessions.filter((s) => s.id !== deleteId);
          if (!remaining.length) remaining.push(newSession());
          setSessions(remaining);
          if (activeId === deleteId) setActiveId(remaining[0].id);
          setDeleteId(null);
          setError("");
        }}
      />
    </>
  );
}
function AnswerExtras({
  answer,
  onCopy,
  onQuestion,
  pending,
  onIncident,
}: {
  answer: ChatAnswer;
  onCopy: (text: string) => Promise<boolean>;
  onQuestion: (q: string) => void;
  pending: boolean;
  onIncident: () => void;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <>
      {answer.references.length > 0 && (
        <div className="chat-references">
          <span>Đọc thêm từ Xe Ơi</span>
          {answer.references.map((ref) => (
            <Link
              key={ref.id}
              href={ref.href}
              className={ref.kind === "post" ? "community" : "library"}
            >
              <BookOpen size={15} />
              <span>{ref.title}</span>
            </Link>
          ))}
        </div>
      )}
      {answer.questions.length > 0 && (
        <div className="chat-mechanic-questions">
          <strong>Câu hỏi mang theo khi gặp thợ</strong>
          <ul>
            {answer.questions.map((q, i) => (
              <li key={i}>{q}</li>
            ))}
          </ul>
          <button
            onClick={() => {
              void onCopy(answer.questions.join("\n")).then((success) =>
                setCopied(success),
              );
            }}
          >
            {copied ? <Check size={15} /> : <Clipboard size={15} />}Sao chép câu
            hỏi
          </button>
        </div>
      )}
      <div className="chat-answer-actions">
        <Link href="/incidents?from=assistant" onClick={onIncident}>
          <NotebookPen size={15} />
          Ghi lại sự cố
        </Link>
      </div>
      {answer.followUps.length > 0 && (
        <div className="chat-follow-ups">
          {answer.followUps.map((q) => (
            <button key={q} disabled={pending} onClick={() => onQuestion(q)}>
              {q}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
