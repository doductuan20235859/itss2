import { AuthPage } from "@/features/account/auth-page";
export const metadata = { title: "Tạo tài khoản demo" };
export default function Page() {
  return <AuthPage mode="register" />;
}
