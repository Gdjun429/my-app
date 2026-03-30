import Link from "next/link";

export default function Home() {
  const featureCards = [
    {
      title: "二手交易",
      description: "发布与查找教材、电子产品和生活用品等校园内可信交易信息。",
    },
    {
      title: "租房 / 转租 / 拼车",
      description: "覆盖校内外租住、短租转租与日常出行拼车的实用信息。",
    },
    {
      title: "校园问答 / 互助",
      description: "围绕课程、科研、生活经验互相解答，形成高效互助网络。",
    },
    {
      title: "失物招领",
      description: "集中发布失物与招领线索，帮助物品更快回到失主手中。",
    },
  ];

  const campuses = ["东区", "西区", "中区", "北区", "南区", "高新区"];

  return (
    <div className="min-h-full bg-slate-50 text-slate-900">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <nav className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:px-6">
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
        </nav>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-medium tracking-wide text-slate-600">
              中科大校园信息板
            </p>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              中科大校园信息板
            </h1>
            <p className="mt-4 text-base leading-7 text-slate-700 sm:text-lg">
              面向中国科学技术大学的高信任校园信息与互助平台
            </p>
            <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
              在这里，你可以高效获取二手、租住、问答互助与失物招领信息，
              连接同学之间真实、及时、友善的校园协作网络。
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/browse"
                className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-700"
              >
                浏览信息
              </Link>
              <Link
                href="/post/new"
                className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100"
              >
                发布信息
              </Link>
            </div>
          </div>
        </section>

        <section id="features" className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
            主要功能
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {featureCards.map((card) => (
              <article
                key={card.title}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <h3 className="text-lg font-semibold text-slate-900">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {card.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section id="campus" className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
            按校区浏览
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {campuses.map((campus) => (
              <button
                key={campus}
                type="button"
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
              >
                {campus}
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
