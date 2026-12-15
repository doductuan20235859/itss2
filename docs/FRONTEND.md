# Kiến trúc frontend — Xe Ơi

## Phạm vi và giả định

Theo trao đổi ngày 16/11/2026, giai đoạn này xây dựng frontend chạy local bằng
Next.js App Router. Dữ liệu mẫu và thao tác của người dùng được giữ trong
localStorage, không yêu cầu PostgreSQL, Prisma hoặc dịch vụ xác thực.
Đăng nhập là mô phỏng; đây không phải cơ chế phân quyền cho sản phẩm thật.
Không có đặt lịch, kết nối thợ hoặc thanh toán. Trợ lý AI cung cấp thông tin
tham khảo qua Gemini, không đưa ra kết luận chẩn đoán.

## Information Architecture

| ID  | Màn hình             | URL                                        | Nội dung / tương tác                                              |
| --- | -------------------- | ------------------------------------------ | ----------------------------------------------------------------- |
| S0  | Trang chủ            | `/`                                        | Tìm nhanh, nhóm sự cố, nội dung nổi bật                           |
| S1  | Thư viện             | `/knowledge`                               | Nhóm bộ phận, hướng dẫn, câu hỏi                                  |
| S2  | Tra cứu triệu chứng  | `/symptoms`                                | Tìm kiếm, nhóm, mức cảnh báo                                      |
| S3  | Chi tiết triệu chứng | `/symptoms/[slug]`                         | Tab nguyên nhân, kiểm tra, câu hỏi, chi phí, cộng đồng            |
| S4  | Hướng dẫn kiểm tra   | `/guides/[slug]`                           | Checklist quan sát, giới hạn an toàn                              |
| S5  | Cộng đồng            | `/community`                               | Từ khóa, nhóm, loại xe, triệu chứng, chi phí, sắp xếp, phân trang |
| S6  | Chi tiết chia sẻ     | `/community/[slug]`                        | Câu chuyện, bình luận / trả lời, liên kết thư viện                |
| S7  | Viết / sửa bài       | `/community/new`, `/community/[slug]/edit` | Form, ảnh, xem trước, gửi chờ duyệt                               |
| S8  | Sự cố của tôi        | `/incidents`                               | Form trong dialog, danh sách, trạng thái, xóa có xác nhận         |
| S9  | Chi tiết sự cố       | `/incidents/[id]`                          | Mô tả, triệu chứng, trạng thái xử lý                              |
| S10 | Đã lưu               | `/saved`                                   | Triệu chứng, hướng dẫn, bài viết                                  |
| S11 | Cá nhân              | `/profile`                                 | Sửa hồ sơ, bài của tôi, đăng xuất, reset bản demo                 |
| S12 | Đăng nhập demo       | `/login`                                   | Đăng nhập / quay lại thao tác đang làm                            |
| S13 | Đăng ký demo         | `/register`                                | Validate form, tài khoản trình duyệt                              |
| S14 | Tìm kiếm tổng hợp    | `/search`                                  | Phân nhóm kiến thức và cộng đồng                                  |
| S15 | Kiểm duyệt demo      | `/moderation`                              | Duyệt / từ chối / ẩn bài, báo cáo nội dung                        |
| S16 | Trợ lý AI            | `/assistant`                               | Hội thoại, ngữ cảnh triệu chứng/bài viết, nguồn liên quan, cảnh báo, lịch sử |

Sidebar dùng chung: Trang chủ, Thư viện, Cộng đồng, Trợ lý AI, Sự cố của tôi, Đã lưu,
Cá nhân. Desktop có sidebar cố định; tablet và điện thoại dùng menu đóng/mở.
Các tác vụ phụ sử dụng dialog. Chi tiết triệu chứng dùng tab.

## Luồng và Screen Transition Diagram

```mermaid
flowchart TD
  S0["S0 · Trang chủ"] -->|Tra cứu| S2["S2 · Triệu chứng"]
  S0 --> S1["S1 · Thư viện"]
  S1 --> S2
  S2 -->|Chọn triệu chứng| S3["S3 · Chi tiết triệu chứng"]
  S3 -->|Tab kiểm tra| S4["S4 · Hướng dẫn"]
  S4 -->|Câu hỏi và phương án| S3
  S3 -->|Kinh nghiệm liên quan| S6["S6 · Chi tiết bài"]
  S0 --> S5["S5 · Cộng đồng"]
  S5 -->|Tìm, lọc, chọn bài| S6
  S6 -->|Kiến thức tương ứng| S3
  S5 -->|Viết bài| A{Đã đăng nhập demo?}
  A -->|Chưa| S12["S12 · Đăng nhập"]
  S12 -->|Đăng ký| S13["S13 · Đăng ký"]
  S13 -->|Hợp lệ| S11["S11 · Cá nhân"]
  S12 -->|Đăng nhập thành công| R{Điểm đến đang chờ?}
  R -->|Viết / sửa bài| S7["S7 · Viết / sửa bài"]
  R -->|Sự cố cá nhân| S8["S8 · Sự cố của tôi"]
  R -->|Lưu triệu chứng| S3
  R -->|Lưu hướng dẫn| S4
  R -->|Bình luận / lưu bài| S6
  R -->|Không có URL quay lại| S11
  A -->|Rồi| S7
  S7 --> V{Form hợp lệ?}
  V -->|Chưa| S7
  V -->|Rồi, xem trước và gửi| S6
  S6 -->|Bình luận khi đã đăng nhập và bài đã duyệt| S6
  S6 -->|Chưa đăng nhập khi bình luận| S12
  S0 --> S8["S8 · Sự cố của tôi"]
  S8 -->|Chưa đăng nhập| S12
  S8 -->|Ghi nhận, chọn bản ghi| S9["S9 · Chi tiết sự cố"]
  S9 -->|Tra cứu triệu chứng| S3
  S3 -->|Lưu khi đã đăng nhập, giữ nguyên trang| S3
  S4 -->|Lưu khi đã đăng nhập, giữ nguyên trang| S4
  S6 -->|Lưu khi đã đăng nhập, giữ nguyên trang| S6
  S3 -->|Chưa đăng nhập khi lưu| S12
  S4 -->|Chưa đăng nhập khi lưu| S12
  S0 -->|Sidebar, cần đăng nhập| S10["S10 · Đã lưu"]
  S10 -->|Chưa đăng nhập| S12
  R -->|Danh sách đã lưu| S10
  S10 --> S3
  S10 --> S4
  S10 --> S6
  S11 -->|Bài của tôi| S6
  S11 -->|Tài khoản kiểm duyệt| S15["S15 · Kiểm duyệt demo"]
  S11 -->|Đăng xuất| S0
  S0 -->|Đăng nhập| S12
  S12 -->|Chọn tài khoản kiểm duyệt demo| S15
  S15 -->|Duyệt / từ chối / ẩn| S6
  S0 -->|Tìm kiếm tổng hợp| S14["S14 · Kết quả tìm kiếm"]
  S14 --> S3
  S14 --> S4
  S14 --> S6
  S0 -->|Nút nổi hoặc điều hướng chung| S16["S16 · Trợ lý AI"]
  S3 -->|Hỏi AI kèm triệu chứng| S16
  S6 -->|Hỏi AI kèm bài viết| S16
  S16 -->|Nguồn thư viện| S3
  S16 -->|Hướng dẫn liên quan| S4
  S16 -->|Câu chuyện liên quan| S6
  S16 -->|Xem lại mô tả trước khi lưu| S8
  S16 -->|Chưa đăng nhập khi ghi sự cố| S12
  R -->|Ghi sự cố từ AI| S8
  S16 -->|Về trang chủ| S0
```

## Dữ liệu và tổ chức code

`src/data` là seed có ID ổn định; `src/types` định nghĩa quan hệ bằng ID.
Triệu chứng liên kết tới nguyên nhân, hướng dẫn, câu hỏi và phương án.
Bài chia sẻ và bản ghi sự cố tham chiếu cùng các ID triệu chứng.
`src/features/demo` quản lý trạng thái trình duyệt có phiên bản; dữ liệu mẫu
được hợp nhất với dữ liệu người dùng, không ghi đè người dùng khi tải lại.
Reset là thao tác riêng có xác nhận và chỉ tác động namespace của ứng dụng.

Trợ lý dùng route `/api/chat` trên máy chủ; key chỉ đọc từ biến môi trường.
`src/lib/chat-knowledge.ts` truy xuất nội dung thư viện/bài mẫu đã xuất bản,
`chat-contract.ts` kiểm tra request, phản hồi và lịch sử bằng Zod. Tin nhắn được
lưu trong `xeoi.chat.v1.<userId|guest>`; chỉ gửi tối đa 20 tin gần nhất khi hỏi.
ID S16 được bổ sung để giữ nguyên S15 là màn hình kiểm duyệt trong phiên bản
frontend hiện tại, dù bảng phân công tham khảo gọi chatbot là S15.

Pages/layout dùng Server Components; các feature cần state và localStorage
dùng Client Components. Form dùng React Hook Form và Zod. UI chung ở
`src/components`; giao diện nền dùng shadcn/ui và Lucide.

## Design System

- Tên tạm: **Xe Ơi**, giọng văn rõ ràng, gần gũi sinh viên.
- Màu: cam đất `#df6942`, mực `#26312c`, nền `#f7f8f5`, xanh lá an toàn.
- Font: Be Vietnam Pro; nội dung dài 13–14 px, nhãn 10–12 px, tiêu đề đậm.
- Spacing: thang 4/8 px; card 20–24 px, khoảng cách khu vực 28–32 px.
- Card trắng, viền nhạt, bo 16 px. Cam cho hành động chính, màu cảnh báo có nhãn.
- Focus ring rõ, label cho input, nút icon có accessible name, giảm animation
  khi người dùng chọn reduced motion, hỗ trợ bàn phím cho dialog và tab.
- Đầy đủ empty, loading, error, success, validation và trạng thái chờ duyệt.

## Nội dung tham khảo

Toàn bộ câu chuyện mẫu là giả lập. Nguyên nhân là khả năng tham khảo, không
phải kết luận. Giá là dữ liệu minh họa chưa xác minh; luôn tách tiền linh kiện
và công. Hướng dẫn chỉ gồm quan sát bên ngoài, không tháo lắp hoặc chạy thử
khi phanh, lốp, nhiên liệu có dấu hiệu nguy hiểm.

Đọc hướng dẫn đúng dòng xe tại [Honda Việt Nam](https://www.honda.com.vn/xe-may/dich-vu-sau-ban-hang/huong-dan-su-dung).
Nguồn này là tài liệu đọc thêm, không xác nhận các nguyên nhân hoặc giá mẫu.
