"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight, Eye, EyeOff, ShieldCheck, UserRound } from "lucide-react";
import { FieldError } from "@/components/shared/common";
import { useDemo } from "@/features/demo/demo-provider";
import { loginSchema, registerSchema } from "@/lib/validation";
import { makeId, passwordHash, safeNext } from "@/lib/format";

export function AuthPage({ mode }: { mode: "login" | "register" }) {
  return (
    <div className="auth-layout">
      <div className="auth-art">
        <div className="eyebrow">CÙNG NHAU HIỂU XE HƠN</div>
        <h2>
          Một người bạn nhỏ
          <br />
          cho mọi hành trình.
        </h2>
        <p>
          Lưu điều hữu ích, ghi lại chuyện xe và chia sẻ những bài học cùng cộng
          đồng sinh viên.
        </p>
        <Image
          src="/illustrations/scooter.svg"
          alt="Chiếc xe máy nhỏ cùng bạn trên mọi hành trình"
          width={540}
          height={350}
        />
      </div>
      <div className="auth-form">
        {mode === "login" ? <LoginForm /> : <RegisterForm />}
      </div>
    </div>
  );
}
function LoginForm() {
  const { state, setState, notify } = useDemo();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
  function enter(userId: string, moderator = false) {
    setState((current) => ({ ...current, userId }));
    notify("Đã đăng nhập vào bản trải nghiệm.");
    router.push(moderator ? "/moderation" : safeNext());
  }
  async function submit(values: z.infer<typeof loginSchema>) {
    setError("");
    const found = state.users.find(
      (user) => user.email.toLowerCase() === values.email.toLowerCase().trim(),
    );
    if (
      !found ||
      (found.passwordHash
        ? (await passwordHash(values.password)) !== found.passwordHash
        : values.password !== "Demo@1234")
    ) {
      setError("Email hoặc mật khẩu demo chưa đúng.");
      return;
    }
    enter(found.id);
  }
  return (
    <>
      <div className="eyebrow">RẤT VUI ĐƯỢC GẶP BẠN</div>
      <h1>Chào bạn quay lại!</h1>
      <p className="muted">
        Đăng nhập để tiếp tục câu chuyện cùng chiếc xe của mình.
      </p>
      <form onSubmit={handleSubmit(submit)} noValidate>
        <div className="form-field">
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            className="field-input"
            type="email"
            autoComplete="email"
            placeholder="ban@example.com"
            {...register("email")}
            aria-invalid={!!errors.email}
          />
          <FieldError message={errors.email?.message} />
        </div>
        <div className="form-field">
          <label htmlFor="login-password">Mật khẩu demo</label>
          <div className="row" style={{ position: "relative" }}>
            <input
              id="login-password"
              className="field-input"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Nhập mật khẩu"
              style={{ paddingRight: 43 }}
              {...register("password")}
              aria-invalid={!!errors.password}
            />
            <button
              type="button"
              className="icon-button"
              style={{ position: "absolute", right: 6 }}
              aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <FieldError message={errors.password?.message} />
        </div>
        {error && (
          <p className="inline-error" role="alert">
            {error}
          </p>
        )}
        <button className="button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Đang kiểm tra…" : "Đăng nhập"}
          <ArrowRight size={15} />
        </button>
      </form>
      <div className="auth-divider">hoặc khám phá nhanh</div>
      <button
        type="button"
        className="button button-secondary"
        onClick={() => enter("u1")}
      >
        <UserRound size={15} />
        Dùng tài khoản sinh viên
      </button>
      <button
        type="button"
        className="text-link"
        style={{ justifyContent: "center", marginTop: 14 }}
        onClick={() => enter("u2", true)}
      >
        <ShieldCheck size={13} />
        Dùng tài khoản kiểm duyệt
      </button>
      <div className="demo-credentials">
        Email: sinhvien@xeoi.demo
        <br />
        Mật khẩu: Demo@1234
        <br />
        Tài khoản và dữ liệu chỉ phục vụ trải nghiệm trên trình duyệt này.
      </div>
      <p className="auth-switch">
        Bạn mới đến? <Link href="/register">Tạo tài khoản demo</Link>
      </p>
    </>
  );
}
function RegisterForm() {
  const { state, setState, notify } = useDemo();
  const router = useRouter();
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      school: "",
      password: "",
      confirmPassword: "",
    },
  });
  async function submit(values: z.infer<typeof registerSchema>) {
    setError("");
    if (
      state.users.some(
        (user) =>
          user.email.toLowerCase() === values.email.toLowerCase().trim(),
      )
    ) {
      setError(
        "Email đã có trong bản demo này. Bạn hãy đăng nhập hoặc dùng email khác.",
      );
      return;
    }
    const id = makeId("user");
    const hash = await passwordHash(values.password);
    setState((current) => ({
      ...current,
      userId: id,
      users: [
        ...current.users,
        {
          id,
          name: values.name,
          email: values.email.trim().toLowerCase(),
          school: values.school,
          bio: "",
          vehicle: "",
          color: "green",
          role: "student",
          demo: false,
          passwordHash: hash,
        },
      ],
    }));
    notify("Đã tạo tài khoản trải nghiệm trên trình duyệt này.");
    router.push(safeNext());
  }
  return (
    <>
      <div className="eyebrow">THÊM MỘT NGƯỜI BẠN ĐỒNG HÀNH</div>
      <h1>Cùng bắt đầu nhé.</h1>
      <p className="muted">
        Tạo hồ sơ demo để lưu và thử các thao tác. Không dùng mật khẩu của tài
        khoản thật.
      </p>
      <form onSubmit={handleSubmit(submit)} noValidate>
        {[
          {
            name: "name" as const,
            label: "Tên hiển thị",
            placeholder: "Mình nên gọi bạn là gì?",
            type: "text",
          },
          {
            name: "email" as const,
            label: "Email demo",
            placeholder: "ban@example.com",
            type: "email",
          },
          {
            name: "school" as const,
            label: "Trường học (không bắt buộc)",
            placeholder: "Ngôi trường của bạn",
            type: "text",
          },
          {
            name: "password" as const,
            label: "Mật khẩu demo",
            placeholder: "Ít nhất 6 ký tự",
            type: "password",
          },
          {
            name: "confirmPassword" as const,
            label: "Nhập lại mật khẩu",
            placeholder: "Nhập lại mật khẩu demo",
            type: "password",
          },
        ].map((field) => (
          <div className="form-field" key={field.name}>
            <label htmlFor={`register-${field.name}`}>{field.label}</label>
            <input
              id={`register-${field.name}`}
              className="field-input"
              type={field.type}
              placeholder={field.placeholder}
              autoComplete={
                field.type === "password"
                  ? "new-password"
                  : field.name === "email"
                    ? "email"
                    : "off"
              }
              {...register(field.name)}
              aria-invalid={!!errors[field.name]}
            />
            <FieldError message={errors[field.name]?.message} />
          </div>
        ))}
        {error && (
          <p className="inline-error" role="alert">
            {error}
          </p>
        )}
        <button className="button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Đang tạo…" : "Tạo tài khoản demo"}
          <ArrowRight size={15} />
        </button>
      </form>
      <p className="auth-switch">
        Đã có tài khoản demo? <Link href="/login">Đăng nhập</Link>
      </p>
    </>
  );
}
