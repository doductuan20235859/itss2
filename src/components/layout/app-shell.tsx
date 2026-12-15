"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent, type ReactNode } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Bot,
  Bookmark,
  CircleHelp,
  ChevronRight,
  LayoutDashboard,
  Menu,
  NotebookPen,
  Search,
  ShieldCheck,
  UserRound,
  UsersRound,
  Wrench,
  X,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Avatar } from "@/components/shared/common";
import { useDemo } from "@/features/demo/demo-provider";

const navigation = [
  { href: "/", label: "Trang chủ", icon: LayoutDashboard },
  { href: "/knowledge", label: "Thư viện kiến thức", icon: BookOpen },
  { href: "/community", label: "Cộng đồng", icon: UsersRound },
  { href: "/assistant", label: "Trợ lý AI", icon: Bot },
  { href: "/incidents", label: "Sự cố của tôi", icon: NotebookPen },
  { href: "/saved", label: "Nội dung đã lưu", icon: Bookmark },
  { href: "/profile", label: "Trang cá nhân", icon: UserRound },
];
function TopbarSearchForm({ initialQuery }: { initialQuery: string }) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  function search(event: FormEvent) {
    event.preventDefault();
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  }
  return (
    <form className="topbar-search" onSubmit={search} role="search">
      <Search size={17} />
      <input
        aria-label="Tìm kiếm toàn bộ nội dung"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Tìm triệu chứng, kiến thức, kinh nghiệm…"
      />
      <button type="submit" aria-label="Tìm kiếm">
        <span>↵</span>
      </button>
    </form>
  );
}

function TopbarSearch({ pathname }: { pathname: string }) {
  const searchParams = useSearchParams();
  const urlQuery = pathname === "/search" ? (searchParams.get("q") ?? "") : "";
  return (
    <TopbarSearchForm
      key={`${pathname}::${urlQuery}`}
      initialQuery={urlQuery}
    />
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, storageError } = useDemo();
  const [menuOpen, setMenuOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const active = (href: string) =>
    href === "/"
      ? pathname === "/"
      : href === "/knowledge"
        ? ["/knowledge", "/symptoms", "/guides"].some((prefix) =>
            pathname.startsWith(prefix),
          )
        : pathname.startsWith(href);
  const current =
    navigation.find((item) => active(item.href))?.label ??
    (pathname === "/search"
      ? "Tìm kiếm"
      : pathname === "/moderation"
        ? "Kiểm duyệt demo"
        : "Chào mừng bạn");

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Đến nội dung chính
      </a>
      {menuOpen && (
        <button
          className="sidebar-backdrop"
          aria-label="Đóng menu điều hướng"
          onClick={() => setMenuOpen(false)}
        />
      )}
      <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
        <Link href="/" className="brand" onClick={() => setMenuOpen(false)}>
          <span className="brand-symbol">
            <Wrench size={23} strokeWidth={2.2} />
          </span>
          <span>
            xe<span className="brand-accent">ơi</span>
            <span className="brand-dot">.</span>
            <small>HIỂU XE, AN TÂM ĐI</small>
          </span>
        </Link>
        <button
          className="icon-button mobile-close"
          onClick={() => setMenuOpen(false)}
          aria-label="Đóng menu"
        >
          <X size={20} />
        </button>
        <div className="sidebar-label">CÙNG BẠN TRÊN MỌI HÀNH TRÌNH</div>
        <nav className="main-nav" aria-label="Điều hướng chính">
          {navigation.map(({ href, label, icon: Icon }, index) => (
            <Link
              key={href}
              href={href}
              onClick={() => setMenuOpen(false)}
              className={`nav-item ${active(href) ? "active" : ""} ${index === 4 ? "nav-divider" : ""}`}
              aria-current={active(href) ? "page" : undefined}
            >
              <Icon size={20} strokeWidth={1.7} />
              <span>{label}</span>
              {active(href) && <span className="active-dot" />}
            </Link>
          ))}
          {user?.role === "moderator" && (
            <Link
              href="/moderation"
              className={`nav-item ${pathname === "/moderation" ? "active" : ""}`}
              onClick={() => setMenuOpen(false)}
            >
              <ShieldCheck size={20} />
              Kiểm duyệt demo
            </Link>
          )}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <span className="little-spark">✳</span>
            <h3>
              Đi một chặng đường,
              <br />
              hiểu xe thêm một chút.
            </h3>
            <p>
              Kiến thức nhỏ, tự tin lớn.
              <br />
              Bắt đầu từ những điều cơ bản.
            </p>
            <Link href="/knowledge" onClick={() => setMenuOpen(false)}>
              Khám phá thư viện <ArrowUpRight size={16} />
            </Link>
          </div>
          <Link
            className="sidebar-profile"
            href={user ? "/profile" : "/login"}
            onClick={() => setMenuOpen(false)}
          >
            <Avatar user={user} />
            <span>
              <strong>{user?.name ?? "Bạn đồng hành mới"}</strong>
              <small>
                {user ? "Tài khoản trải nghiệm" : "Đăng nhập để cùng chia sẻ"}
              </small>
            </span>
            <ChevronRight size={15} />
          </Link>
        </div>
      </aside>
      <div className="app-body">
        <header className="topbar">
          <div className="topbar-start">
            <button
              className="icon-button mobile-menu"
              onClick={() => setMenuOpen(true)}
              aria-label="Mở menu điều hướng"
            >
              <Menu size={23} />
            </button>
            <span className="topbar-page">{current}</span>
          </div>
          <Suspense fallback={<TopbarSearchForm initialQuery="" />}>
            <TopbarSearch pathname={pathname} />
          </Suspense>
          <div className="topbar-actions">
            <span className="experience-pill">
              <span />
              Bản trải nghiệm
            </span>
            <button
              className="icon-button"
              aria-label="Thông tin bản trải nghiệm"
              onClick={() => setHelpOpen(true)}
            >
              <CircleHelp size={21} />
            </button>
            <Link
              href={user ? "/profile" : "/login"}
              aria-label={user ? "Mở trang cá nhân" : "Đăng nhập"}
            >
              <Avatar user={user} small />
            </Link>
          </div>
        </header>
        <main id="main-content" className="main-content">
          {storageError && (
            <div role="alert" className="storage-alert">
              {storageError}
              <Link href="/profile">Mở trang Cá nhân</Link>
            </div>
          )}
          {children}
        </main>
        <footer className="app-footer">
          <span>
            xeơi. <span className="footer-dot">·</span> Một chút kiến thức,
            nhiều hơn an tâm.
          </span>
          <span>
            Nội dung tham khảo <span className="footer-dot">·</span> Cùng học,
            cùng chia sẻ
          </span>
        </footer>
      </div>
      {pathname !== "/assistant" && <Link className="chat-launcher" href="/assistant" aria-label="Mở Trợ lý AI"><Bot size={23}/><span>Hỏi Xe Ơi</span></Link>}
      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent className="dialog-wide">
          <DialogHeader>
            <DialogTitle>Chào bạn đến với Xe Ơi</DialogTitle>
            <DialogDescription>
              Góc kiến thức và kinh nghiệm xe máy dành cho sinh viên.
            </DialogDescription>
          </DialogHeader>
          <div className="prose-copy">
            <p>
              Đây là bản frontend trải nghiệm. Bạn có thể tìm kiếm, lưu nội
              dung, ghi sự cố, đăng bài và bình luận với dữ liệu được lưu trên
              trình duyệt này.
            </p>
            <p>
              Câu chuyện mẫu là giả lập. Giá sửa chữa là số minh họa chưa xác
              minh. Đăng nhập demo chưa tạo tài khoản trên máy chủ.
            </p>
            <p>
              Xe Ơi cung cấp thông tin tham khảo và không kết luận lỗi, đặt lịch
              hoặc giao dịch sửa chữa.
            </p>
          </div>
          <Link
            className="button"
            href="/login"
            onClick={() => setHelpOpen(false)}
          >
            Trải nghiệm tài khoản demo <ArrowUpRight size={16} />
          </Link>
        </DialogContent>
      </Dialog>
    </div>
  );
}
