import { AuthPage } from "@/features/account/auth-page";
export const metadata = { title: "Đăng nhập demo" };
export default function Page() {
  return <AuthPage mode="login" />;
}
