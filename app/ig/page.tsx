import type { Metadata } from "next";
import { tools } from "@/app/tools-data";
import { getLiveIgPosts } from "@/lib/instagram/posts";
import { headers } from "next/headers";
import { countPageView, isBot } from "@/lib/instagram/stats";
import { SITE_CONFIG } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "From Instagram | BoringTools",
  description: "The free tools from our latest Instagram posts. No signup.",
  robots: { index: false, follow: false },
  alternates: { canonical: `${SITE_CONFIG.url}/ig` },
};

export default async function InstagramLinkPage() {
  const ua = (await headers()).get("user-agent");
  if (!isBot(ua)) await countPageView();
  const posts = getLiveIgPosts().slice(0, 8);
  const latest = posts[0];

  return (
    <div className="min-h-screen bg-white text-[#0f172a] font-sans">
      <main className="max-w-md mx-auto px-4 pt-16 pb-20">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold uppercase tracking-widest mb-4">
            <span className="w-2 h-2 rounded-full bg-orange-500" />
            From Instagram
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Tools from our posts
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Tap the one you saw. Free, no signup, runs in your browser.
          </p>
        </div>

        <div className="space-y-6">
          {posts.map((post) => (
            <section key={post.id}>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                {post.title}
              </h2>
              <div className="space-y-2">
                {post.toolIds.map((toolId) => {
                  const tool = tools.find((t) => t.id === toolId);
                  if (!tool) return null;
                  return (
                    <a
                      key={toolId}
                      href={`/go/${post.id}/${tool.id}`}
                      className="block rounded-2xl border border-slate-200 bg-slate-50 hover:bg-white hover:border-orange-400 px-4 py-3 transition"
                    >
                      <div className="text-sm font-bold text-slate-900">{tool.name}</div>
                      <div className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                        {tool.description}
                      </div>
                    </a>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        <a
          href={latest ? `/go/${latest.id}/all-tools` : "/"}
          className="mt-8 block text-center rounded-2xl bg-slate-900 text-white text-sm font-bold px-4 py-3 hover:bg-orange-600 transition"
        >
          See all 100+ tools
        </a>
      </main>
    </div>
  );
}
