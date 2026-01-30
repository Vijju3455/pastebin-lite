import type { NextApiRequest, NextApiResponse } from "next";
import { redis } from "@/lib/redis";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { id } = req.query;
  const key = `paste:${id}`;

  const paste = await redis.hgetall(key);

  if (!paste || !paste.content) {
    return res.status(404).json({ error: "Not found" });
  }

  const now =
    process.env.TEST_MODE === "1" && req.headers["x-test-now-ms"]
      ? Number(req.headers["x-test-now-ms"])
      : Date.now();

  // TTL check
  if (paste.ttl_seconds) {
    const expiresAt =
      Number(paste.created_at) + Number(paste.ttl_seconds) * 1000;

    if (now > expiresAt) {
      await redis.del(key);
      return res.status(404).json({ error: "Expired" });
    }
  }

  const views = Number(paste.views);
  const maxViews = paste.max_views ? Number(paste.max_views) : null;

  if (maxViews !== null && views >= maxViews) {
    return res.status(404).json({ error: "View limit exceeded" });
  }

  await redis.hincrby(key, "views", 1);

  res.status(200).json({
    content: paste.content,
    remaining_views:
      maxViews === null ? null : maxViews - (views + 1),
    expires_at: paste.ttl_seconds
      ? new Date(
          Number(paste.created_at) +
            Number(paste.ttl_seconds) * 1000
        ).toISOString()
      : null,
  });
}
