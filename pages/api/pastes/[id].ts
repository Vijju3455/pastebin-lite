/*import type { NextApiRequest, NextApiResponse } from "next";
import { redis } from "@/lib/redis";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;
  const key = `paste:${id}`;

  const paste = await redis.hgetall<any>(key);
  if (!paste || !paste.content) return res.status(404).json({ error: "Not found" });

  const testMode = process.env.TEST_MODE === "1";
  const now =
    testMode && req.headers["x-test-now-ms"]
      ? Number(req.headers["x-test-now-ms"])
      : Date.now();

  if (paste.expires_at && now > Number(paste.expires_at))
    return res.status(404).json({ error: "Expired" });

  if (paste.remaining_views !== null) {
    const views = Number(paste.remaining_views);
    if (views <= 0) return res.status(404).json({ error: "Views exceeded" });
    await redis.hincrby(key, "remaining_views", -1);
  }

  res.status(200).json({
    content: paste.content,
    remaining_views:
      paste.remaining_views !== null ? Math.max(Number(paste.remaining_views) - 1, 0) : null,
    expires_at: paste.expires_at
      ? new Date(Number(paste.expires_at)).toISOString()
      : null,
  });
}
*/
// cspell:ignore hgetall hincrby

// cspell:ignore hgetall hincrby
import type { NextApiRequest, NextApiResponse } from "next";
import { redis } from "@/lib/redis";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { id } = req.query;

  if (typeof id !== "string") {
    return res.status(404).json({ error: "Not found" });
  }

  const key = `paste:${id}`;
  const paste = await redis.hgetall<Record<string, string>>(key);

  if (!paste || !paste.content) {
    return res.status(404).json({ error: "Not found" });
  }

  // Deterministic time support
  const testMode = process.env.TEST_MODE === "1";
  const now =
    testMode && req.headers["x-test-now-ms"]
      ? Number(req.headers["x-test-now-ms"])
      : Date.now();

  // TTL check
  if (paste.expires_at && now > Number(paste.expires_at)) {
    return res.status(404).json({ error: "Expired" });
  }

  // View limit check
  if (paste.max_views) {
    const usedViews = Number(paste.views || "0");
    const maxViews = Number(paste.max_views);

    if (usedViews >= maxViews) {
      return res.status(404).json({ error: "Views exceeded" });
    }

    await redis.hincrby(key, "views", 1);
  }

  return res.status(200).json({
    content: paste.content,
    remaining_views: paste.max_views
      ? Number(paste.max_views) - Number(paste.views || "0") - 1
      : null,
    expires_at: paste.expires_at
      ? new Date(Number(paste.expires_at)).toISOString()
      : null,
  });
}


