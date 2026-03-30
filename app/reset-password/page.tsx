"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const [supabase] = useState(() => createClient());
  const router = useRouter();
  const searchParams = useSearchParams();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [canReset, setCanReset] = useState(false);
  const [isCheckingRecovery, setIsCheckingRecovery] = useState(true);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setCanReset(true);
      }
    });

    const initRecoverySession = async () => {
      const code = searchParams.get("code");

      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) {
          setErrorMessage(error.message);
        }
      }

      const { data } = await supabase.auth.getSession();
      if (data.session) {
        setCanReset(true);
      }

      setIsCheckingRecovery(false);
    };

    void initRecoverySession();

    return () => {
      subscription.unsubscribe();
    };
  }, [searchParams, supabase.auth]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!canReset) {
      setErrorMessage("请通过邮箱中的重置链接进入此页面后再修改密码。");
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage("两次输入的密码不一致，请重新确认。");
      return;
    }

    setIsLoading(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setIsLoading(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setSuccessMessage("密码修改成功，请重新登录");
    setNewPassword("");
    setConfirmPassword("");
    setTimeout(() => {
      router.push("/login");
    }, 1200);
  };

  return (
    <div className="min-h-full bg-slate-50 text-slate-900">
      <main className="mx-auto flex w-full max-w-md flex-col px-4 py-12 sm:px-6 lg:py-16">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            重置密码
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            请输入你的新密码
          </p>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label
                htmlFor="newPassword"
                className="text-sm font-medium text-slate-700"
              >
                新密码
              </label>
              <input
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="请输入新密码"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition-colors focus:border-slate-500"
                required
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="confirmPassword"
                className="text-sm font-medium text-slate-700"
              >
                确认新密码
              </label>
              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="请再次输入新密码"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition-colors focus:border-slate-500"
                required
              />
            </div>

            {!canReset && !isCheckingRecovery ? (
              <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-700">
                请通过邮箱中的重置链接进入本页面。
              </p>
            ) : null}

            {isCheckingRecovery ? (
              <p className="rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-sm text-slate-600">
                正在验证重置链接，请稍候...
              </p>
            ) : null}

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
              disabled={isLoading || !canReset || isCheckingRecovery}
              className="inline-flex w-full items-center justify-center rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {isLoading ? "更新中..." : "更新密码"}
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
