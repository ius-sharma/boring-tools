import { NextRequest, NextResponse } from "next/server";
import { tools } from "@/app/tools-data";
import { findIgPost } from "@/lib/instagram/posts";
import { countClick, isBot } from "@/lib/instagram/stats";

export const dynamic = "force-dynamic";

/**
 * Counted link used by the /ig page: /go/<post id>/<tool id>.
 * Adds 1 to that post/tool's daily count, then opens the tool.
 * Unknown posts or tools just go to the homepage without counting.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ post: string; tool: string }> }
) {
  const { post: postId, tool: toolId } = await params;
  const post = findIgPost(postId);

  const counted = !isBot(req.headers.get("user-agent"));
  let destination = "/";
  if (post && toolId === "all-tools") {
    if (counted) await countClick(post.id, toolId);
  } else if (post && post.toolIds.includes(toolId)) {
    const tool = tools.find((t) => t.id === toolId);
    if (tool) {
      if (counted) await countClick(post.id, tool.id);
      destination = tool.href;
    }
  }

  const res = NextResponse.redirect(new URL(destination, req.url), 302);
  res.headers.set("Cache-Control", "no-store");
  res.headers.set("X-Robots-Tag", "noindex");
  return res;
}
