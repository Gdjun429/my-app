"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Post = {
  id: string;
  author_email: string;
  title: string;
  category: string;
  campus: string;
  content: string;
  contact: string | null;
  status: string;
  created_at: string;
  image_urls: string[];
};

function formatTime(time: string) {
  const date = new Date(time);
  if (Number.isNaN(date.getTime())) return "未知时间";
  return date.toLocaleString("zh-CN", { hour12: false });
}

export default function PostDetailPage() {
  const [supabase] = useState(() => createClient());
  const params = useParams<{ id: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [canViewContact, setCanViewContact] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const fetchPost = async () => {
      setIsLoading(true);
      setErrorMessage("");
      setNotFound(false);

      const id = params?.id;
      if (!id) {
        setNotFound(true);
        setIsLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("posts")
        .select("*")
        .eq("id", id)
        .eq("status", "published")
        .single();

      if (error) {
        if (error.code === "PGRST116") {
          setNotFound(true);
        } else {
          setErrorMessage(error.message);
        }
        setIsLoading(false);
        return;
      }

      if (!data || data.status !== "published") {
        setNotFound(true);
        setIsLoading(false);
        return;
      }

      const { data: userData } = await supabase.auth.getUser();
      const currentEmail = userData.user?.email?.toLowerCase() ?? "";
      const hasPermission =
        !!currentEmail &&
        (currentEmail.endsWith("@mail.ustc.edu.cn") ||
          currentEmail.endsWith("@ustc.edu.cn"));
      setCanViewContact(hasPermission);

      setPost(data as Post);
      setIsLoading(false);
    };

    void fetchPost();
  }, [params, supabase]);

  return (
    <div className="min-h-full bg-slate-50 text-slate-900">
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            帖子详情
          </h1>
        </section>

        {isLoading ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm sm:p-8">
            正在加载帖子详情...
          </section>
        ) : null}

        {!isLoading && errorMessage ? (
          <section className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 shadow-sm sm:p-8">
            加载失败：{errorMessage}
          </section>
        ) : null}

        {!isLoading && !errorMessage && notFound ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm sm:p-8">
            帖子不存在或已被删除
          </section>
        ) : null}

        {!isLoading && !errorMessage && !notFound && post ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
              {post.title}
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              {post.category} · {post.campus}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              作者邮箱：{post.author_email}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              发布时间：{formatTime(post.created_at)}
            </p>
            <div className="mt-5">
              {post.image_urls?.length > 0 ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {post.image_urls.map((url, index) => (
                    <Image
                      key={`${url}-${index}`}
                      src={url}
                      alt={`${post.title} 图片 ${index + 1}`}
                      unoptimized
                      width={800}
                      height={448}
                      className="h-56 w-full rounded-lg border border-slate-200 object-cover"
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-sm text-slate-500">
                  暂无图片
                </div>
              )}
            </div>
            <div className="mt-5 whitespace-pre-wrap text-sm leading-7 text-slate-700">
              {post.content}
            </div>
            {!canViewContact && post.contact?.trim() ? (
              <p className="mt-5 text-sm text-slate-500">
                你当前无权查看联系方式
              </p>
            ) : null}
            <div className="mt-5">
              {!post.contact?.trim() ? (
                <p className="text-sm text-slate-700">联系方式：未提供联系方式</p>
              ) : canViewContact ? (
                <p className="text-sm text-slate-700">联系方式：{post.contact}</p>
              ) : (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                  <p>仅已认证中科大用户可查看联系方式，请先登录</p>
                  <Link
                    href="/login"
                    className="mt-3 inline-flex rounded-md border border-amber-300 bg-white px-3 py-1.5 text-sm font-medium text-amber-900 transition-colors hover:bg-amber-100"
                  >
                    前往登录
                  </Link>
                </div>
              )}
            </div>
          </section>
        ) : null}

        <div>
          <Link
            href="/browse"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100"
          >
            返回浏览页
          </Link>
        </div>
      </main>
    </div>
  );
}
