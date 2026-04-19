"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from '../../lib/supabaseClient'
import Navbar from "../components/Navbar";

type PendingPost = {
  id: string;
  author_email: string;
  title: string;
  category: string;
  campus: string;
  content: string;
  created_at: string;
};

function formatTime(time: string) {
  const date = new Date(time);
  if (Number.isNaN(date.getTime())) return "未知时间";
  return date.toLocaleString("zh-CN", { hour12: false });
}

function excerpt(text: string, maxLength = 110) {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}...`;
}

export default function AdminPage() {

  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [hasAdminAccess, setHasAdminAccess] = useState(false);
  const [pendingPosts, setPendingPosts] = useState<PendingPost[]>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [processingPostId, setProcessingPostId] = useState<string | null>(null);

  useEffect(() => {
    const loadAdminData = async () => {
      setErrorMessage("");

      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError || !userData.user) {
        router.replace("/login");
        return;
      }

      const currentEmail = userData.user.email ?? "";
      const { data: adminRows, error: adminError } = await supabase
        .from("admin_users")
        .select("email")
        .eq("email", currentEmail)
        .limit(1);

      if (adminError) {
        setErrorMessage(adminError.message);
        setIsLoading(false);
        return;
      }

      const isAdmin = Array.isArray(adminRows) && adminRows.length > 0;
      if (!isAdmin) {
        setHasAdminAccess(false);
        setIsLoading(false);
        return;
      }

      setHasAdminAccess(true);

      const { data: postsData, error: postsError } = await supabase
        .from("posts")
        .select("*")
        .eq("status", "pending_review")
        .order("created_at", { ascending: false });

      if (postsError) {
        setErrorMessage(postsError.message);
        setIsLoading(false);
        return;
      }

      setPendingPosts((postsData as PendingPost[]) ?? []);
      setIsLoading(false);
    };

    void loadAdminData();
  }, [router, supabase]);

  const handleReview = async (postId: string, nextStatus: "published" | "hidden") => {
    setErrorMessage("");
    setSuccessMessage("");
    setProcessingPostId(postId);

    const { error } = await supabase
      .from("posts")
      .update({ status: nextStatus })
      .eq("id", postId);

    setProcessingPostId(null);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setPendingPosts((prev) => prev.filter((post) => post.id !== postId));
    setSuccessMessage(nextStatus === "published" ? "已通过" : "已隐藏");
  };

  return (
    <div className="min-h-full bg-slate-50 text-slate-900">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <Navbar />

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            管理后台
          </h1>
          <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
            用于审核用户发布的信息
          </p>
        </section>

        {isLoading ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm sm:p-8">
            正在加载管理员数据...
          </section>
        ) : null}

        {!isLoading && !hasAdminAccess ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-sm text-slate-700">你没有管理员权限</p>
            <Link
              href="/"
              className="mt-4 inline-flex rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100"
            >
              返回首页
            </Link>
          </section>
        ) : null}

        {!isLoading && hasAdminAccess ? (
          <section className="space-y-4">
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
              待审核帖子
            </h2>

            {errorMessage ? (
              <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {errorMessage}
              </p>
            ) : null}

            {successMessage ? (
              <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
                {successMessage}
              </p>
            ) : null}

            {pendingPosts.length === 0 ? (
              <article className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600 shadow-sm">
                当前没有待审核帖子
              </article>
            ) : (
              <div className="grid gap-4">
                {pendingPosts.map((post) => (
                  <article
                    key={post.id}
                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <h3 className="text-lg font-semibold text-slate-900">
                      {post.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      作者：{post.author_email}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {post.category} · {post.campus}
                    </p>
                    <p className="mt-3 text-sm leading-6 text-slate-600">
                      {excerpt(post.content)}
                    </p>
                    <p className="mt-2 text-sm text-slate-500">
                      发布时间：{formatTime(post.created_at)}
                    </p>
                    <div className="mt-4 flex gap-3">
                      <button
                        type="button"
                        onClick={() => handleReview(post.id, "published")}
                        disabled={processingPostId === post.id}
                        className="inline-flex rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
                      >
                        通过
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReview(post.id, "hidden")}
                        disabled={processingPostId === post.id}
                        className="inline-flex rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        隐藏
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : null}
      </main>
    </div>
  );
}
