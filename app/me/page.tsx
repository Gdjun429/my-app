"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from '../../lib/supabaseClient'
import Navbar from "../components/Navbar";

type Post = {
  id: string;
  title: string;
  category: string;
  campus: string;
  content: string;
  created_at: string;
  image_urls: string[];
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

export default function MePage() {
  
  const router = useRouter();
  const actions = ["我发布的", "我收藏的", "通知消息"];
  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState("");
  const [myPosts, setMyPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [redirecting, setRedirecting] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const loadUser = async () => {
      setErrorMessage("");
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        setRedirecting(true);
        setLoading(false);
        setTimeout(() => {
          router.replace("/login");
        }, 800);
        return;
      }

      setEmail(data.user.email ?? "");
      setUserId(data.user.id);

      const { data: postsData, error: postsError } = await supabase
        .from("posts")
        .select("*")
        .eq("user_id", data.user.id)
        .order("created_at", { ascending: false });

      if (postsError) {
        setErrorMessage(postsError.message);
      } else {
        setMyPosts((postsData as Post[]) ?? []);
      }

      setLoading(false);
    };

    void loadUser();
  }, [router, supabase]);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    await supabase.auth.signOut();
    router.push("/");
  };

  const handleDelete = async (postId: string) => {
    if (!window.confirm("确定要删除这条帖子吗？")) {
      return;
    }

    setErrorMessage("");
    setSuccessMessage("");
    setDeletingId(postId);

    const { error } = await supabase.from("posts").delete().eq("id", postId);

    setDeletingId(null);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setMyPosts((prev) => prev.filter((post) => post.id !== postId));
    setSuccessMessage("删除成功");
  };

  if (loading) {
    return (
      <div className="min-h-full bg-slate-50 text-slate-900">
        <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-sm text-slate-600">正在加载个人中心...</p>
          </section>
        </main>
      </div>
    );
  }

  if (redirecting) {
    return (
      <div className="min-h-full bg-slate-50 text-slate-900">
        <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-sm text-slate-600">
              当前未登录，正在跳转到登录页...
            </p>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-slate-50 text-slate-900">
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <Navbar />

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            我的
          </h1>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-semibold tracking-tight">个人信息</h2>
          <div className="mt-4 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
            <p>
              <span className="font-medium text-slate-800">当前登录邮箱：</span>
              {email}
            </p>
            <p>
              <span className="font-medium text-slate-800">当前状态：</span>
              已登录
            </p>
            <p>
              <span className="font-medium text-slate-800">用户 ID：</span>
              {userId}
            </p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={isSigningOut}
            className="mt-5 inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {isSigningOut ? "退出中..." : "退出登录"}
          </button>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
            我发布的帖子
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

          {myPosts.length === 0 ? (
            <article className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600 shadow-sm">
              你还没有发布任何帖子
            </article>
          ) : (
            <div className="grid gap-4">
              {myPosts.map((post) => (
                <article
                  key={post.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  {post.image_urls?.length > 0 ? (
                    <Image
                      src={post.image_urls[0]}
                      alt={`${post.title} 首图`}
                      unoptimized
                      width={960}
                      height={320}
                      className="h-40 w-full rounded-lg border border-slate-200 object-cover"
                    />
                  ) : (
                    <div className="flex h-40 w-full items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-500">
                      暂无图片
                    </div>
                  )}
                  <h3 className="mt-4 text-lg font-semibold text-slate-900">
                    {post.title}
                  </h3>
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
                    <Link
                      href={`/posts/${post.id}/edit`}
                      className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100"
                    >
                      编辑
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(post.id)}
                      disabled={deletingId === post.id}
                      className="inline-flex items-center justify-center rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {deletingId === post.id ? "删除中..." : "删除"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
            常用入口
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {actions.map((action) => (
              <button
                key={action}
                type="button"
                className="rounded-xl border border-slate-200 bg-white p-5 text-left text-base font-medium shadow-sm transition-colors hover:bg-slate-100"
              >
                {action}
              </button>
            ))}
          </div>
        </section>

        <p className="text-sm text-slate-600">个人中心已接入基础登录态。</p>
      </main>
    </div>
  );
}
