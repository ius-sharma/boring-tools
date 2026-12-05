import { Redis } from "@upstash/redis";

/**
 * Anonymous counters for the /ig link-in-bio page.
 *
 * Stores only totals per day (IST): how many times /ig was opened, and how
 * many taps each post/tool button got. No IPs, cookies or user ids, so it
 * works without analytics consent. If Redis isn't configured, counting is
 * skipped and the page still works.
 */

const KEY_PREFIX = "ig:v1";
const KEEP_DAYS = 180;

function getRedis(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token && !url.includes("placeholder")) {
    return new Redis({ url, token });
  }
  return null;
}

const BOT_UA = /bot|crawl|spider|slurp|facebookexternalhit|preview|monitor|headless|curl|wget|python/i;

/** True for crawlers and link-preview fetchers, which shouldn't be counted. */
export function isBot(userAgent: string | null | undefined): boolean {
  return !userAgent || BOT_UA.test(userAgent);
}

export function istDate(d: Date = new Date()): string {
  return new Date(d.getTime() + 330 * 60 * 1000).toISOString().slice(0, 10);
}

function dayKey(date: string) {
  return `${KEY_PREFIX}:${date}`;
}

async function bump(field: string): Promise<void> {
  const redis = getRedis();
  if (!redis) return;
  const key = dayKey(istDate());
  try {
    await redis.hincrby(key, field, 1);
    await redis.expire(key, KEEP_DAYS * 24 * 60 * 60);
  } catch (e) {
    console.warn("ig stats: count failed", e);
  }
}

/** One open of the /ig page. */
export function countPageView() {
  return bump("_page");
}

/** One tap on a tool button for a post. */
export function countClick(postId: string, toolId: string) {
  return bump(`${postId}|${toolId}`);
}

export interface IgDayStats {
  date: string;
  pageViews: number;
  clicks: { post: string; tool: string; count: number }[];
}

export async function readStats(days: number): Promise<{ enabled: boolean; days: IgDayStats[] }> {
  const redis = getRedis();
  if (!redis) return { enabled: false, days: [] };

  const out: IgDayStats[] = [];
  const now = Date.now();
  for (let i = 0; i < days; i++) {
    const date = istDate(new Date(now - i * 24 * 60 * 60 * 1000));
    const raw = (await redis.hgetall<Record<string, number | string>>(dayKey(date))) || {};
    const clicks: IgDayStats["clicks"] = [];
    let pageViews = 0;
    for (const [field, value] of Object.entries(raw)) {
      const count = Number(value) || 0;
      if (field === "_page") {
        pageViews = count;
        continue;
      }
      const [post, tool] = field.split("|");
      clicks.push({ post, tool, count });
    }
    clicks.sort((a, b) => b.count - a.count);
    out.push({ date, pageViews, clicks });
  }
  return { enabled: true, days: out };
}
