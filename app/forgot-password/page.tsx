"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const USTC_EMAIL_DOMAINS = ["@mail.ustc.edu.cn", "@ustc.edu.cn"];

function isUstcEmail(email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  return USTC_EMAIL_DOMAINS.some((domain) => normalizedEmail.endsWith(domain));
}

export default function ForgotPasswordPage() {
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!isUstcEmail(email)) {
      setErrorMessage("仅支持 @mail.ustc.edu.cn 或 @ustc.edu.cn 邮箱。");
      return;
    }

    setIsLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setIsLoading(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setSuccessMessage("重置邮件已发送，请前往邮箱查看");
  };

  return (
    <div className="min-h-full bg-slate-50 text-slate-900">
      <main className="mx-auto flex w-full max-w-md flex-col px-4 py-12 sm:px-6 lg:py-16">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            忘记密码
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            输入你的中科大邮箱，我们会向你发送重置密码链接
          </p>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium text-slate-700">
                邮箱
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="name@mail.ustc.edu.cn"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition-colors focus:border-slate-500"
                required
              />
            </div>

            {errorMessage ? (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {errorMessage}
              </p>
            ) : null}

            {successMessage ? (
              <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                {successMessage}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex w-full items-center justify-center rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {isLoading ? "发送中..." : "发送重置邮件"}
            </button>
          </form>

          <p className="mt-6 text-sm text-slate-600">
            <Link
              href="/login"
              className="font-medium text-slate-800 underline underline-offset-2"
            >
              返回登录
            </Link>
          </p>
        </section>
      </main>
    </div>
  );
}
