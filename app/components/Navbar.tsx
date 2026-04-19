"use client";

import Link from "next/link";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, signOut } = useAuth();

  return (
    <nav className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:px-6">
      <div className="flex items-center justify-between">
        <ul className="flex flex-wrap items-center gap-2 text-sm sm:gap-3">
          <li>
            <Link
              href="/"
              className="inline-flex rounded-md px-3 py-1.5 font-medium text-slate-700 transition-colors hover:bg-slate-100"
            >
              首页
            </Link>
          </li>
          <li>
            <Link
              href="/browse"
              className="inline-flex rounded-md px-3 py-1.5 font-medium text-slate-700 transition-colors hover:bg-slate-100"
            >
              浏览信息
            </Link>
          </li>
          <li>
            <Link
              href="/post/new"
              className="inline-flex rounded-md px-3 py-1.5 font-medium text-slate-700 transition-colors hover:bg-slate-100"
            >
              发布信息
            </Link>
          </li>
          <li>
            <Link
              href="/me"
              className="inline-flex rounded-md px-3 py-1.5 font-medium text-slate-700 transition-colors hover:bg-slate-100"
            >
              我的
            </Link>
          </li>
          <li>
            <Link
              href="/admin"
              className="inline-flex rounded-md px-3 py-1.5 font-medium text-slate-700 transition-colors hover:bg-slate-100"
            >
              管理后台
            </Link>
          </li>
        </ul>
        <div className="flex items-center gap-2">
          {user ? (
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-700">{user.email}</span>
              <button
                onClick={signOut}
                className="inline-flex rounded-md px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
              >
                退出登录
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="inline-flex rounded-md px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
              >
                登录
              </Link>
              <span className="text-slate-400">/</span>
              <Link
                href="/signup"
                className="inline-flex rounded-md px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
              >
                注册
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}