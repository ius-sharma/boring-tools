/**
 * Instagram posts that point people to the /ig link-in-bio page.
 *
 * Each entry is one reel or carousel. It appears on /ig once `liveFrom`
 * has passed, newest first. Add next week's posts here when the weekly
 * batch is scheduled. Every tool button on /ig goes through
 * /go/<post id>/<tool id>, which counts the tap before opening the tool,
 * so the numbers say which post sent the visitor and which tool they wanted.
 */
export interface IgPost {
  /** Short, stable id used in the counted link, e.g. "w1-r1-cgpa". */
  id: string;
  /** When the post goes live on Instagram (ISO time with offset). */
  liveFrom: string;
  /** What the post was about, in a few words, shown on /ig. */
  title: string;
  /** Tool ids from app/tools-data.ts that the post features. */
  toolIds: string[];
}

export const IG_POSTS: IgPost[] = [
  {
    id: "w1-c1-students",
    liveFrom: "2026-12-05T13:00:00+05:30",
    title: "5 free tools I wish I'd had in first year",
    toolIds: [
      "cgpa-target-planner",
      "attendance-calculator",
      "text-to-handwriting",
      "pdf-merger",
      "pomodoro-timer",
    ],
  },
  {
    id: "w1-r1-cgpa",
    liveFrom: "2026-12-07T19:30:00+05:30",
    title: "Can you still hit your target CGPA?",
    toolIds: ["cgpa-target-planner"],
  },
  {
    id: "w1-c2-freelancers",
    liveFrom: "2026-12-08T13:00:00+05:30",
    title: "5 free tools for freelancers",
    toolIds: [
      "freelancer-pricing-calculator",
      "invoice-generator",
      "gst-calculator",
      "qr-generator",
      "image-compressor",
    ],
  },
  {
    id: "w1-r2-freelance",
    liveFrom: "2026-12-08T19:30:00+05:30",
    title: "Should you take that ₹25,000 project?",
    toolIds: ["freelancer-pricing-calculator"],
  },
  {
    id: "w1-r3-qr",
    liveFrom: "2026-12-09T19:30:00+05:30",
    title: "A QR code that doesn't look like 2010",
    toolIds: ["qr-generator"],
  },
  {
    id: "w1-r4-planets",
    liveFrom: "2026-12-10T19:30:00+05:30",
    title: "Your weight on other planets",
    toolIds: ["your-weight-on-other-planets"],
  },
  {
    id: "w1-r5-handwriting",
    liveFrom: "2026-12-11T19:30:00+05:30",
    title: "Turn typed text into handwriting",
    toolIds: ["text-to-handwriting"],
  },
];

/** Posts already live, newest first. */
export function getLiveIgPosts(now: Date = new Date()): IgPost[] {
  return IG_POSTS.filter((p) => new Date(p.liveFrom).getTime() <= now.getTime()).sort(
    (a, b) => new Date(b.liveFrom).getTime() - new Date(a.liveFrom).getTime()
  );
}

export function findIgPost(id: string): IgPost | undefined {
  return IG_POSTS.find((p) => p.id === id);
}
