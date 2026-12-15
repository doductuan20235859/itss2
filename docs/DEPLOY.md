# Deploy frontend lên Vercel

## Website đã triển khai

- URL production: <https://xeoi-frontend.vercel.app>
- Project: `xeoi-frontend`, workspace `itss` (`itss6`), gói Hobby.
- Ngày deploy: 16/11/2026. Trạng thái READY; URL production truy cập công khai
  trả HTTP 200 và hiển thị đúng ứng dụng Xe Ơi.
- Thư mục local đã được liên kết với project bằng Vercel CLI.

Cập nhật chính project này sau khi sửa code:

```powershell
cd D:\itss\frontend
npx --yes vercel@latest deploy --prod --scope itss6 --project xeoi-frontend
```

`.vercelignore` loại dependencies, build local, test, ảnh chụp và file môi
trường khỏi source upload. Key AI được lưu riêng trong Production Environment Variables.

Project đã có `vercel.json` chọn framework Next.js. Không cần database
cho bản demo. Trợ lý AI cần `GEMINI_API_KEY` và `GEMINI_MODEL`.
Thêm key dạng Sensitive vào môi trường Production và deploy lại để áp dụng.
Không đưa key vào file `vercel.json` hoặc biến `NEXT_PUBLIC_*`.
Thiếu key chỉ ảnh hưởng chat, các chức năng dữ liệu mẫu vẫn hoạt động.
Có thể deploy bằng CLI trực tiếp
từ thư mục `frontend`, không bắt buộc tạo repository GitHub.

## Đăng nhập

```powershell
cd D:\itss\frontend
npx --yes vercel@latest login
```

Mở liên kết xác thực do CLI cung cấp, đăng nhập hoặc tạo tài khoản Vercel và
xác nhận kết nối. Chỉ thực hiện xác thực trên website Vercel; không gửi mật
khẩu hoặc token qua cuộc trò chuyện. Mã xác thực có thời hạn; chạy lại lệnh
đăng nhập nếu mã cũ hết hạn.

## Deploy

```powershell
npx --yes vercel@latest --prod
```

Chọn tài khoản cá nhân và gói Hobby miễn phí khi tạo project mới. Giữ thư mục
hiện tại (`./`) và các thiết lập build Next.js được phát hiện tự động.
CLI sẽ in URL khi deploy hoàn tất. Thư mục `.vercel/` đã nằm trong `.gitignore`.

Lần cập nhật sau chạy lại lệnh deploy trong cùng thư mục để dùng project đã
liên kết. Có thể kết nối GitHub sau để tự động deploy khi push code.

## Dữ liệu của bản demo

Nội dung được lưu bằng localStorage, riêng theo trình duyệt và tên miền.
Dữ liệu tạo trên localhost không tự chuyển sang website đã deploy; các
người dùng cũng không đồng bộ bài viết và bình luận cho nhau.
