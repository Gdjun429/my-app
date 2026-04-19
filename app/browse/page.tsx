"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { supabase } from '../../lib/supabaseClient'
import Navbar from "../components/Navbar";

type Post = {
  id: string;
  user_id: string;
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

const CATEGORY_FILTERS = [
  "全部",
  "二手交易",
  "租房/转租/拼车",
  "校园问答/互助",
  "失物招领",
];

const CAMPUS_FILTERS = ["全部", "东区", "西区", "中区", "北区", "南区", "高新区"];

function formatTime(time: string) {
  if (!time) return "未知时间";
  const date = new Date(time);
  if (Number.isNaN(date.getTime())) return "未知时间";
  return date.toLocaleString("zh-CN", { hour12: false });
}

function excerpt(text: string, maxLength = 110) {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}...`;
}

export default function BrowsePage() {
  
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("全部");
  const [selectedCampus, setSelectedCampus] = useState("全部");

  useEffect(() => {
    const fetchPosts = async () => {
      setIsLoading(true);
      setErrorMessage("");

      const { data, error } = await supabase
        .from("posts")
        .select("*")
        .eq("status", "published")
        .order("created_at", { ascending: false });

      if (error) {
        setErrorMessage(error.message);
        setIsLoading(false);
        return;
      }

      setPosts((data as Post[]) ?? []);
      setIsLoading(false);
    };

    void fetchPosts();
  }, [supabase]);

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const categoryMatch =
        selectedCategory === "全部" || post.category === selectedCategory;
      const campusMatch = selectedCampus === "全部" || post.campus === selectedCampus;
      return categoryMatch && campusMatch;
    });
  }, [posts, selectedCampus, selectedCategory]);

  return (
    <div className="min-h-full bg-slate-50 text-slate-900">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <Navbar />

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            浏览信息
          </h1>
          <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
            按分类与校区查看中科大校园信息
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
            分类
          </h2>
          <div className="flex flex-wrap gap-3">
            {CATEGORY_FILTERS.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                  selectedCategory === category
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
            校区筛选
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {CAMPUS_FILTERS.map((campus) => (
              <button
                key={campus}
                type="button"
                onClick={() => setSelectedCampus(campus)}
                className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                  selectedCampus === campus
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                }`}
              >
                {campus}
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
            帖子列表
          </h2>

          {isLoading ? (
            <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600 shadow-sm">
              正在加载帖子...
            </div>
          ) : null}

          {errorMessage ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700 shadow-sm">
              读取失败：{errorMessage}
            </div>
          ) : null}

          {!isLoading && !errorMessage && filteredPosts.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600 shadow-sm">
              暂无帖子
            </div>
          ) : null}

          {!isLoading && !errorMessage && filteredPosts.length > 0 ? (
            <div className="grid gap-4">
              {filteredPosts.map((post) => (
                <Link
                  key={post.id}
                  href={`/posts/${post.id}`}
                  className="block rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:bg-slate-100"
                >
                  <article>
                    {post.image_urls?.length > 0 ? (
                      <Image
                        src={post.image_urls[0]}
                        alt={`${post.title} 封面图`}
                        unoptimized
                        width={960}
                        height={352}
                        className="h-44 w-full rounded-lg border border-slate-200 object-cover"
                      />
                    ) : (
                      <div className="flex h-44 w-full items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-500">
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
                      作者：{post.author_email}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      发布时间：{formatTime(post.created_at)}
                    </p>
                  </article>
                </Link>
              ))}
            </div>
          ) : null}
        </section>
      </main>
    </div>
  );
}
