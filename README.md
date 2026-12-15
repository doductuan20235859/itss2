# Frontend MVP — Kiến thức và kinh nghiệm về sự cố xe máy

**Website:** <https://xeoi-frontend.vercel.app> — Vercel Hobby.
Xem [hướng dẫn deploy và cập nhật](docs/DEPLOY.md).

Frontend MVP **Xe Ơi** dành cho sinh viên. Giao diện desktop-first, có responsive,
tương tác với dữ liệu mẫu và lưu thay đổi trên trình duyệt bằng localStorage.

Đây là bản demo có API Gemini cho Trợ lý AI; chưa có database hoặc xác thực máy chủ.
Toàn bộ câu chuyện seed là giả lập. Giá sửa chữa là dữ liệu minh họa chưa
xác minh; nguyên nhân và nội dung kiểm tra chỉ để tham khảo.

## Môi trường

- Node.js 20 LTS trở lên (khuyến nghị Node.js 22 LTS) và npm.
- Git để quản lý source code.
- PostgreSQL không cần chạy trong giai đoạn frontend.

## Chạy ứng dụng

Mở PowerShell hoặc terminal trong thư mục gốc của repository (`itss2`):

```powershell
npm ci
npm run dev
```

Truy cập <http://localhost:3000>. Nhấn `Ctrl+C` trong terminal để dừng server.
Nếu PowerShell chặn file `npm.ps1`, dùng `npm.cmd run dev`.

Khi lấy source về máy khác, cài đúng dependencies theo lockfile trước khi chạy:

```powershell
npm ci
```

## Thành phần

- Next.js App Router và React.
- TypeScript, Tailwind CSS và ESLint.
- shadcn/ui: button, card, input, label, textarea, tabs, badge và dialog.
- Lucide React để hiển thị icon.
- React Hook Form, Zod và `@hookform/resolvers` để quản lý và kiểm tra form.

## Lệnh hỗ trợ

```powershell
npm run typecheck
npm run lint
npm run build
npm run start
npm run test:e2e
```

`npm run typecheck` kiểm tra kiểu dữ liệu TypeScript độc lập. `npm run lint` kiểm tra quy tắc ESLint. `npm run build` tạo production build; `npm run start` chạy build đó.

## Tài khoản demo

| Vai trò    | Email                 | Mật khẩu    |
| ---------- | --------------------- | ----------- |
| Sinh viên  | `sinhvien@xeoi.demo`  | `Demo@1234` |
| Kiểm duyệt | `kiemduyet@xeoi.demo` | `Demo@1234` |

Trang Đăng nhập cũng có nút vào nhanh hai tài khoản này. Đăng ký cho phép
tạo tài khoản cục bộ; hãy dùng thông tin và mật khẩu giả lập. Xóa dữ liệu
trình duyệt hoặc đặt lại demo sẽ mất các tài khoản và nội dung tự tạo.

## Chức năng đã triển khai

- Trang chủ với tra cứu nhanh và minh họa xe máy bằng SVG.
- Thư viện: 6 nhóm, 18 triệu chứng, 45 nguyên nhân, 18 hướng dẫn với 36 bước
  quan sát, 18 câu hỏi cho thợ và 12 phương án có bảng chi phí minh họa.
- Tìm kiếm có và không dấu, từ khóa tương đương, bộ lọc, sắp xếp, phân trang.
- 38 bài cộng đồng mẫu (36 đã đăng, 1 chờ duyệt, 1 cần chỉnh sửa), 42 bình luận.
- Viết và chỉnh sửa bài, tải ảnh JPG/PNG/WebP tối đa 1 MB, xem trước, gửi chờ duyệt.
- Bình luận, trả lời, đánh dấu hữu ích và báo cáo nội dung.
- Sự cố cá nhân: tạo, xem, sửa, đánh dấu xử lý và xóa có xác nhận.
- Lưu triệu chứng, hướng dẫn và bài viết; xem và bỏ lưu.
- Đăng nhập/đăng ký demo, cập nhật hồ sơ, xem bài của tôi và đăng xuất.
- Kiểm duyệt demo: duyệt, yêu cầu chỉnh sửa, ẩn bài và xem xét báo cáo.
- Loading, empty, error, success, validation, 404 và phục hồi dữ liệu demo lỗi.
- Trợ lý AI tại `/assistant`: hội thoại Gemini, câu hỏi gợi ý, chọn loại xe,
  nguồn thư viện/cộng đồng liên quan, cảnh báo an toàn, câu hỏi cho thợ và
  chuyển mô tả sang form sự cố để người dùng kiểm tra trước khi lưu.
- Lịch sử AI riêng cho khách/từng tài khoản demo, tối đa 20 phiên, có tạo mới
  và xóa sau xác nhận. Nút “Hỏi Trợ lý AI” từ chi tiết triệu chứng/bài chia sẻ.

## Luồng dùng thử

1. Trang chủ → tìm “đề không lên” → chọn triệu chứng → mở các tab nguyên nhân,
   hướng dẫn, câu hỏi, phương án/chi phí và cộng đồng.
2. Đăng nhập sinh viên → ghi một sự cố → mở chi tiết → sửa ghi chú → đánh dấu đã xử lý.
3. Cộng đồng → chia sẻ trải nghiệm → điền form → xem trước → gửi chờ duyệt.
4. Đăng xuất → vào tài khoản kiểm duyệt → duyệt bài → trở lại bài để bình luận.
5. Lưu một triệu chứng hoặc hướng dẫn → Nội dung đã lưu → tải lại trang để kiểm tra lưu trữ.

Để đặt lại toàn bộ dữ liệu Xe Ơi trên trình duyệt: Cá nhân → Bản trải nghiệm →
Đặt lại bản demo → xác nhận. Chức năng xóa namespace `xeoi.frontend.v1`,
lịch sử `xeoi.chat.v1.*` và bản nháp chuyển từ AI của ứng dụng.

## Kiến trúc và thiết kế

[Xem IA, User Flow, Screen Transition Diagram và Design System](docs/FRONTEND.md).

## Cấu trúc source

```text
src/
  app/            # Layout, trang và CSS của App Router
  components/     # Layout, UI shadcn, component dùng chung
  data/           # Seed quan hệ, ID ổn định
  features/       # Trang và logic theo nhóm chức năng
  lib/            # Format, validation Zod, nhãn trạng thái
  types/          # Kiểu dữ liệu nghiệp vụ
public/           # Minh họa SVG và tài nguyên tĩnh
tests/            # Kiểm tra luồng bằng Playwright
docs/             # Kiến trúc, thiết kế và luồng
components.json   # Cấu hình shadcn/ui
```

Thêm component giao diện khi cần:

```powershell
npx shadcn@latest add select checkbox skeleton
```

## Kiểm thử trên trình duyệt

```powershell
npm run build
npm run test:e2e
```

Trên Windows, test dùng Microsoft Edge đã cài trên máy. Trên macOS/Linux,
cài browser trước bằng `npx playwright install chromium`. Bộ kiểm thử khởi
động production server ở cổng 3100 và tự dừng khi kết thúc.

Các test kiểm tra quan hệ seed, tìm kiếm/lọc, tab kiến thức, lưu nội dung,
CRUD sự cố, đăng bài qua kiểm duyệt, bình luận/trả lời/báo cáo, đăng ký/đăng
nhập, menu điện thoại và phục hồi dữ liệu trình duyệt bị lỗi.
Ảnh chụp màn hình ở `.artifacts/`; kết quả lỗi và trace ở `test-results/`.

## Cấu hình Trợ lý AI

Sao chép `.env.example` thành `.env.local` ở thư mục gốc của repository (`.env.local` được Git và Vercel upload bỏ qua):

```powershell
Copy-Item .env.example .env.local
```

Sau đó điền khóa thật vào `.env.local`:

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

Khởi động lại server sau khi đổi cấu hình. Khi triển khai, thêm hai biến trên
vào Production Environment Variables của project Vercel và deploy lại.
Không dùng tiền tố `NEXT_PUBLIC_` cho key. Model có thể thay đổi bằng cấu hình;
`gemini-3.5-flash-lite` đã được kiểm tra với API thực tế trong lần tích hợp này.

`POST /api/chat` chỉ gọi Gemini từ máy chủ, dùng ngữ cảnh được truy xuất từ
seed thư viện và bài cộng đồng đã xuất bản. Không gửi hồ sơ, mật khẩu, ảnh hoặc
toàn bộ localStorage lên AI. Người dùng cần tránh nhập dữ liệu riêng tư trong chat.
Các bài tự tạo trong localStorage chưa được đưa vào nguồn tri thức máy chủ.

Câu hỏi tối đa 500 ký tự; mỗi request gửi tối đa 20 tin gần nhất. Có timeout
22 giây và thử lại một lần với lỗi 502/503/504; không tự thử lại lỗi hết hạn mức.
Tình huống nguy hiểm và yêu cầu dịch vụ ngoài phạm vi có phản hồi xác định,
không cần gọi AI. Các liên kết AI đề xuất được đối chiếu với nguồn có thật.

Giới hạn 40 request/phút/IP được giữ trong bộ nhớ của từng server instance,
không phải quota toàn hệ thống và có thể đặt lại khi instance khởi động lại.
Kiểm soát chi tiêu thực tế tại Google Cloud/AI Studio. Bản demo chưa có giới
hạn phân tán hoặc cơ chế đảm bảo tính đúng đắn kỹ thuật của mọi phản hồi AI.

Không có API key thì chức năng thư viện/cộng đồng vẫn hoạt động; chat hiển thị
thông báo cấu hình thay vì giả lập câu trả lời. Các test AI dùng mock, không
tiêu tốn hạn mức Gemini. Không cần database để chạy bản này.
