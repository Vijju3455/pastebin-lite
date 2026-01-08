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
import type { NextApiRequest, NextApiResponse } from "next";
import { redis } from "@/lib/redis";

interface Paste {
  content: string;
  expires_at?: string;
  remaining_views?: string;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;
  if (!id || Array.isArray(id)) return res.status(400).json({ error: "Invalid ID" });

  const key = `paste:${id}`;
  const pasteRaw = await redis.hgetall(key); // type: Record<string, string | null>

  if (!pasteRaw || !pasteRaw.content) return res.status(404).json({ error: "Not found" });

  // Cast safely after checking
const paste: Paste = {
  content: pasteRaw.content as string,
  expires_at: pasteRaw.expires_at as string | undefined,
  remaining_views: pasteRaw.remaining_views as string | undefined,
};

  const testMode = process.env.TEST_MODE === "1";
  const now =
    testMode && req.headers["x-test-now-ms"]
      ? Number(req.headers["x-test-now-ms"])
      : Date.now();

  // Check expiry
  if (paste.expires_at && now > Number(paste.expires_at))
    return res.status(404).json({ error: "Expired" });

  // Handle remaining views
  let remainingViews: number | null = null;
  if (paste.remaining_views !== undefined) {
    remainingViews = Number(paste.remaining_views);
    if (remainingViews <= 0) return res.status(404).json({ error: "Views exceeded" });
    remainingViews = await redis.hincrby(key, "remaining_views", -1);
  }

  res.status(200).json({
    content: paste.content,
    remaining_views: remainingViews,
    expires_at: paste.expires_at ? new Date(Number(paste.expires_at)).toISOString() : null,
  });
}
