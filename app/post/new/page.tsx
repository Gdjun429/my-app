"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const CATEGORY_OPTIONS = [
  "二手交易",
  "租房/转租/拼车",
  "校园问答/互助",
  "失物招领",
];

const CAMPUS_OPTIONS = ["东区", "西区", "中区", "北区", "南区", "高新区"];
const MAX_IMAGE_COUNT = 6;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

function getFileExtension(filename: string) {
  const extension = filename.split(".").pop()?.toLowerCase() ?? "";
  const normalizedExtension = extension.replace(/[^a-z0-9]/g, "");
  return normalizedExtension || "jpg";
}

function toSafeFilename(filename: string) {
  const normalized = filename
    .normalize("NFKD")
    .replace(/[^\w.\-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  if (normalized) {
    return normalized;
  }

  const fallbackExt = getFileExtension(filename);
  return `image.${fallbackExt}`;
}

export default function NewPostPage() {
  const [supabase] = useState(() => createClient());
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(CATEGORY_OPTIONS[0]);
  const [campus, setCampus] = useState(CAMPUS_OPTIONS[0]);
  const [content, setContent] = useState("");
  const [contact, setContact] = useState("");
  const [isCheckingUser, setIsCheckingUser] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [selectedImages, setSelectedImages] = useState<File[]>([]);

  useEffect(() => {
    const checkUser = async () => {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        router.replace("/login");
        return;
      }

      setIsCheckingUser(false);
    };

    void checkUser();
  }, [router, supabase]);

  const previewUrls = useMemo(() => {
    return selectedImages.map((file) => URL.createObjectURL(file));
  }, [selectedImages]);

  useEffect(() => {
    return () => {
      previewUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previewUrls]);

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    setErrorMessage("");
    const files = Array.from(event.target.files ?? []);

    if (files.length > MAX_IMAGE_COUNT) {
      setErrorMessage(`最多上传 ${MAX_IMAGE_COUNT} 张图片。`);
      event.target.value = "";
      return;
    }

    for (const file of files) {
      if (!file.type.startsWith("image/")) {
        setErrorMessage("只能上传图片文件。");
        event.target.value = "";
        return;
      }

      if (file.size > MAX_IMAGE_SIZE) {
        setErrorMessage("单张图片不能超过 5MB。");
        event.target.value = "";
        return;
      }
    }

    setSelectedImages(files);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setIsSubmitting(true);

    const { data, error: userError } = await supabase.auth.getUser();
    if (userError || !data.user) {
      setIsSubmitting(false);
      router.replace("/login");
      return;
    }

    const imageUrls: string[] = [];

    for (const file of selectedImages) {
      const timestamp = Date.now();
      const random = Math.random().toString(36).slice(2, 10);
      const safeFilename = toSafeFilename(file.name);
      const path = `${data.user.id}/${timestamp}-${random}-${safeFilename}`;

      const { error: uploadError } = await supabase.storage
        .from("post-images")
        .upload(path, file);

      if (uploadError) {
        setIsSubmitting(false);
        setErrorMessage(`图片上传失败：${uploadError.message}`);
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from("post-images")
        .getPublicUrl(path);
      imageUrls.push(publicUrlData.publicUrl);
    }

    const { error } = await supabase.from("posts").insert({
      user_id: data.user.id,
      author_email: data.user.email ?? "",
      title: title.trim(),
      category,
      campus,
      content: content.trim(),
      contact: contact.trim() || null,
      status: "pending_review",
      image_urls: imageUrls,
    });

    setIsSubmitting(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setSuccessMessage("发布成功，等待管理员审核");
    setTitle("");
    setCategory(CATEGORY_OPTIONS[0]);
    setCampus(CAMPUS_OPTIONS[0]);
    setContent("");
    setContact("");
    setSelectedImages([]);
  };

  if (isCheckingUser) {
    return (
      <div className="min-h-full bg-slate-50 text-slate-900">
        <main className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-sm text-slate-600">正在加载发布页面...</p>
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
            发布信息
          </h1>
          <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
            发布你的校内信息，帮助更多中科大师生看到
          </p>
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
                placeholder="请输入信息标题"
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
                rows={6}
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder="请输入详细内容"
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
                placeholder="例如：微信 / 手机 / 邮箱"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition-colors focus:border-slate-500"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="images"
                className="text-sm font-medium text-slate-700"
              >
                上传图片（最多 6 张，每张不超过 5MB）
              </label>
              <input
                id="images"
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageChange}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-slate-900 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white"
              />
              <p className="text-sm text-slate-600">
                已选择 {selectedImages.length} 张图片
              </p>
              {previewUrls.length > 0 ? (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {previewUrls.map((url, index) => (
                    <Image
                      key={`${url}-${index}`}
                      src={url}
                      alt={`预览图 ${index + 1}`}
                      unoptimized
                      width={160}
                      height={80}
                      className="h-20 w-full rounded-md border border-slate-200 object-cover"
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-4 text-sm text-slate-500">
                  暂未选择图片
                </div>
              )}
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
              {isSubmitting ? "提交中..." : "提交发布"}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
