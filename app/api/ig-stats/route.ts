import { NextRequest, NextResponse } from "next/server";
import { readStats } from "@/lib/instagram/stats";
import { IG_POSTS } from "@/lib/instagram/posts";

export const dynamic = "force-dynamic";

/**
 * Daily totals for the /ig link-in-bio page, for the weekly Instagram review.
 * Only anonymous counts: page opens and taps per post/tool. ?days=1..60 (default 14).
 */
export async function GET(req: NextRequest) {
  const daysParam = Number(req.nextUrl.searchParams.get("days") || 14);
  const days = Math.min(60, Math.max(1, Number.isFinite(daysParam) ? Math.floor(daysParam) : 14));
  const stats = await readStats(days);

  return NextResponse.json(
    {
      ...stats,
      posts: IG_POSTS.map((p) => ({ id: p.id, liveFrom: p.liveFrom, title: p.title })),
    },
    { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } }
  );
}
