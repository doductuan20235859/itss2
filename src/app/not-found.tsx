import Link from "next/link";
export default function NotFound() {
  return (
    <div className="not-found">
      <strong>404</strong>
      <h1>Hình như mình đi lạc một chút.</h1>
      <p>Nội dung bạn tìm có thể đã chuyển chỗ hoặc không còn tồn tại.</p>
      <Link href="/" className="button">
        Trở về trang chủ
      </Link>
    </div>
  );
}
