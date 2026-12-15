# Kết quả kiểm tra frontend

## Cập nhật Bảo mật, RAG & Vệ sinh Chất lượng — 15/12/2026

- Vá bảo mật `/api/chat`: ưu tiên `x-vercel-forwarded-for` / `x-real-ip` / phần tử cuối `x-forwarded-for` để chống giả mạo IP, thay ngưỡng khóa `503` bằng LRU eviction (`MAX_BUCKETS = 5000`), nâng ngưỡng rate limit lên `40 request/phút/IP` phù hợp môi trường lớp học dùng chung Wi-Fi, bổ sung kiểm tra `sec-fetch-site`, `referer` và yêu cầu Origin/Referer khi chạy production trên Vercel (`VERCEL=1` hoặc `CHAT_REQUIRE_ORIGIN=1`).
- Nâng cấp `chat-knowledge.ts`: xử lý ngữ cảnh phủ định (`detectDanger` không bắt nhầm câu như *"không có mùi xăng"*), giữ từ khóa kỹ thuật tiếng Việt 2 ký tự (`de`, `ga`, `so`, `ro`, `no`, `po`, `bo`, `co`, `ac`, `km`) và chấm điểm theo ranh giới token.
- Xử lý triệt để toàn bộ **6 lỗi** `react-hooks/set-state-in-effect` và **8 cảnh báo** ESLint (`npm run lint`: 0 errors, 0 warnings); `npm run typecheck` chạy độc lập thành công không phụ thuộc build trước; bổ sung nén ảnh client trong `ImageUpload` để bảo vệ dung lượng `localStorage`.
- Chuyển `shadcn` sang `devDependencies`, xử lý lỗ hổng `npm audit`, bổ sung `.env.example` và GitHub Actions CI (`.github/workflows/ci.yml`).

## Cập nhật Trợ lý AI — 07/12/2026

- Production build và TypeScript: đạt.
- Playwright: **41/41 test đạt**, gồm 11 test cũ và các kiểm tra API/chat mới.
- Đã gọi Gemini thật với key máy chủ; model hoạt động: `gemini-3.5-flash-lite`.
  Alias `gemini-flash-latest` từng trả 503 trong lần kiểm tra nên không dùng
  làm cấu hình mặc định. Dịch vụ Gemini có thể gián đoạn tạm thời; đã có retry.
- Hội thoại thực tế từ trình duyệt tới `/api/chat` trả lời tiếng Việt và có
  liên kết nguồn nội bộ; không giả lập câu trả lời khi kết nối thất bại.
- Kiểm tra 320, 390, 768, 1440 px: không tràn ngang. Axe WCAG 2 A/AA không
  phát hiện vi phạm trong khung chat ở trạng thái trống và có phản hồi đã thử.
- Đã kiểm tra validation, lỗi quota/auth/model, timeout, thử lại, loại bỏ nguồn
  không tồn tại, cảnh báo nguy hiểm qua nhiều lượt, giới hạn tần suất, CSRF,
  khôi phục hội thoại và chuyển bản nháp sang form sự cố trước khi lưu.
- Kiểm tra 48 tài nguyên trong `.next/static`: không chứa giá trị API key.
- ESLint cho các file chatbot và test mới: đạt. Lint toàn repository còn
  6 lỗi `react-hooks/set-state-in-effect` có sẵn ở các phần hydrate trạng thái/
  đồng bộ query và 8 cảnh báo cũ; không vô hiệu hóa quy tắc chung để che lỗi.
- Ảnh: `.artifacts/chat-empty-desktop.png`, `.artifacts/chat-live-desktop.png`,
  `.artifacts/chat-mobile.png`. Báo cáo: `.artifacts/chat-visual-qa.json`.

Giới hạn: giới hạn request giữ theo server instance, lịch sử chat giữ theo
trình duyệt và tài khoản demo; không có database hoặc kiểm chứng kỹ thuật
cho mọi nội dung AI. Nguồn giá/câu chuyện có sẵn vẫn là dữ liệu minh họa.

## Kết quả giai đoạn frontend trước

Ngày kiểm tra: **16/11/2026**, múi giờ Asia/Bangkok.

## Kết quả

- `npm run build`: thành công, gồm biên dịch TypeScript và tạo các route.
- `npm run test:e2e`: **11/11 test đạt**, chạy trên Microsoft Edge headless.
- Desktop: viewport 1440 × 1000. Điện thoại: viewport 390 × 844.
- Đã xem ảnh chụp giao diện desktop, điện thoại và bảng chi phí trên điện thoại.
- Server kiểm thử ở cổng 3100 đã dừng sau khi kiểm tra.

## Các hành trình được kiểm tra

1. Quy mô seed và tính hợp lệ của các ID liên kết giữa thư viện/cộng đồng.
2. Trang chủ → tìm không dấu → lọc nhóm bộ phận → lọc mức cảnh báo.
3. Chi tiết triệu chứng → nguyên nhân → chi phí minh họa → cộng đồng → checklist.
4. Lọc cộng đồng theo loại xe/chi phí, sắp xếp hữu ích và chuyển trang.
5. Lưu khi chưa đăng nhập → đăng nhập → quay lại → lưu → tải lại → bỏ lưu.
6. Tạo sự cố → xem chi tiết → chỉnh sửa → đánh dấu đã xử lý → xác nhận xóa.
7. Tạo bài → xem trước → gửi chờ duyệt → đổi tài khoản → duyệt → bình luận,
   trả lời và báo cáo → xem báo cáo bằng tài khoản kiểm duyệt.
8. Đăng ký tài khoản cục bộ → cập nhật hồ sơ → đăng xuất → đăng nhập lại.
9. Tìm kiếm tổng hợp, menu điện thoại, không tràn ngang trang chủ/cộng đồng/
   chi tiết triệu chứng với bảng chi phí.
10. Validation các trường bắt buộc; từ chối ảnh sai định dạng/quá dung lượng;
    nhận ảnh hợp lệ và bỏ ảnh đã chọn; giữ nhãn dữ liệu demo khi sửa bài mẫu.
11. Dữ liệu localStorage bị lỗi → thông báo có thể phục hồi → reset có xác nhận;
    triệu chứng không tồn tại trả trang 404.

## Tài nguyên xem lại

- `.artifacts/home-desktop.png`
- `.artifacts/home-mobile.png`
- `.artifacts/symptom-mobile.png`
- `tests/frontend.spec.ts`

## Giới hạn của giai đoạn này

Xác thực, quyền sở hữu và kiểm duyệt được mô phỏng bằng trạng thái trình duyệt.
Chưa có API, database, migration, xử lý upload máy chủ hoặc xác thực thật.
Chỉ dùng dữ liệu giả lập khi trải nghiệm. Nội dung kỹ thuật và chi phí mẫu
không phải chẩn đoán hoặc báo giá đã xác minh.

ESLint chưa chạy trong vòng kiểm tra này. Các cảnh báo audit của bộ dependencies
đã được ghi nhận ở bước cài đặt; không dùng `npm audit fix --force` để ép thay
phiên bản không tương thích.
