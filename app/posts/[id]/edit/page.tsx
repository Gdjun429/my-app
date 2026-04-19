"use client";

import { useParams, useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

type Post = {
  id: string;
  user_id: string;
  title: string;
  category: string;
  campus: string;
  content: string;
  contact: string | null;
};

const CATEGORY_OPTIONS = [
  "二手交易",
  "租房/转租/拼车",
  "校园问答/互助",
  "失物招领",
];

const CAMPUS_OPTIONS = ["东区", "西区", "中区", "北区", "南区", "高新区"];

export default function EditPostPage() {
  // 不用 useState 了，直接用 supabase
// const [supabase] = useState(() => createClient());
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isOwner, setIsOwner] = useState(false);
  const [post, setPost] = useState<Post | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(CATEGORY_OPTIONS[0]);
  const [campus, setCampus] = useState(CAMPUS_OPTIONS[0]);
  const [content, setContent] = useState("");
  const [contact, setContact] = useState("");

  useEffect(() => {
    const initPage = async () => {
      setIsLoading(true);
      setErrorMessage("");
      setNotFound(false);
      setIsOwner(false);

      const postId = params?.id;
      if (!postId) {
        setNotFound(true);
        setIsLoading(false);
        return;
      }

      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError || !userData.user) {
        router.replace("/login");
        return;
      }

      const { data: postData, error: postError } = await supabase
        .from("posts")
        .select("*")
        .eq("id", postId)
        .single();

      if (postError) {
        if (postError.code === "PGRST116") {
          setNotFound(true);
        } else {
          setErrorMessage(postError.message);
        }
        setIsLoading(false);
        return;
      }

      if (!postData) {
        setNotFound(true);
        setIsLoading(false);
        return;
      }

      if (postData.user_id !== userData.user.id) {
        setIsOwner(false);
        setPost(postData as Post);
        setIsLoading(false);
        return;
      }

      setIsOwner(true);
      setPost(postData as Post);
      setTitle(postData.title ?? "");
      setCategory(postData.category ?? CATEGORY_OPTIONS[0]);
      setCampus(postData.campus ?? CAMPUS_OPTIONS[0]);
      setContent(postData.content ?? "");
      setContact(postData.contact ?? "");
      setIsLoading(false);
    };

    void initPage();
  }, [params, router, supabase]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!post) return;

    setErrorMessage("");
    setSuccessMessage("");
    setIsSubmitting(true);

    const { error } = await supabase
      .from("posts")
      .update({
        title: title.trim(),
        category,
        campus,
        content: content.trim(),
        contact: contact.trim() || null,
        status: "pending_review",
      })
      .eq("id", post.id);

    setIsSubmitting(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setSuccessMessage("修改成功，已重新提交管理员审核");
    setTimeout(() => {
      router.push("/me");
    }, 900);
  };

  if (isLoading) {
    return (
      <div className="min-h-full bg-slate-50 text-slate-900">
        <main className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-sm text-slate-600">正在加载编辑页面...</p>
          </section>
        </main>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="min-h-full bg-slate-50 text-slate-900">
        <main className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-sm text-slate-700">帖子不存在</p>
          </section>
        </main>
      </div>
    );
  }

  if (!isOwner) {
    return (
      <div className="min-h-full bg-slate-50 text-slate-900">
        <main className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-sm text-slate-700">你无权编辑这条帖子</p>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-slate-50 text-slate-900">
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            编辑帖子
          </h1>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label htmlFor="title" className="text-sm font-medium text-slate-700">
                标题
              </label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition-colors focus:border-slate-500"
                required
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <label
                  htmlFor="category"
                  className="text-sm font-medium text-slate-700"
                >
                  分类
                </label>
                <select
                  id="category"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition-colors focus:border-slate-500"
                >
                  {CATEGORY_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label htmlFor="campus" className="text-sm font-medium text-slate-700">
                  校区
                </label>
                <select
                  id="campus"
                  value={campus}
                  onChange={(event) => setCampus(event.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition-colors focus:border-slate-500"
                >
                  {CAMPUS_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="content" className="text-sm font-medium text-slate-700">
                正文
              </label>
              <textarea
                id="content"
                rows={7}
                value={content}
                onChange={(event) => setContent(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition-colors focus:border-slate-500"
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="contact" className="text-sm font-medium text-slate-700">
                联系方式
              </label>
              <input
                id="contact"
                type="text"
                value={contact}
                onChange={(event) => setContact(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition-colors focus:border-slate-500"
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
              disabled={isSubmitting}
              className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {isSubmitting ? "保存中..." : "保存修改"}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
