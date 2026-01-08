/*import type { NextApiRequest, NextApiResponse } from "next";
import { redis } from "@/lib/redis";
import { randomUUID } from "crypto";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { content, ttl_seconds, max_views } = req.body;

  if (!content || typeof content !== "string" || content.trim() === "")
    return res.status(400).json({ error: "Invalid content" });

  if (ttl_seconds !== undefined && (!Number.isInteger(ttl_seconds) || ttl_seconds < 1))
    return res.status(400).json({ error: "Invalid ttl_seconds" });

  if (max_views !== undefined && (!Number.isInteger(max_views) || max_views < 1))
    return res.status(400).json({ error: "Invalid max_views" });

  const id = randomUUID();
  const now = Date.now();

  await redis.hset(`paste:${id}`, {
    content,
    remaining_views: max_views ?? null,
    expires_at: ttl_seconds ? now + ttl_seconds * 1000 : null,
    created_at: now,
  });

  res.status(201).json({
    id,
    url: `${process.env.BASE_URL}/p/${id}`,
  });
}
*/

// pages/api/pastes/index.ts
// cspell:ignore
// cspell:ignore hset
import type { NextApiRequest, NextApiResponse } from "next";
import { redis } from "@/lib/redis";
import { randomUUID } from "crypto";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { content, ttl_seconds, max_views } = req.body;

  // Validate content
  if (typeof content !== "string" || content.trim() === "") {
    return res.status(400).json({ error: "Invalid content" });
  }

  // Validate ttl_seconds
  if (
    ttl_seconds !== undefined &&
    (!Number.isInteger(ttl_seconds) || ttl_seconds < 1)
  ) {
    return res.status(400).json({ error: "Invalid ttl_seconds" });
  }

  // Validate max_views
  if (
    max_views !== undefined &&
    (!Number.isInteger(max_views) || max_views < 1)
  ) {
    return res.status(400).json({ error: "Invalid max_views" });
  }

  const id = randomUUID();
  const now = Date.now();

  // Build Redis hash (NO nulls)
  const data: Record<string, string> = {
    content,
    created_at: String(now),
    views: "0",
  };

  if (ttl_seconds !== undefined) {
    data.expires_at = String(now + ttl_seconds * 1000);
  }

  if (max_views !== undefined) {
    data.max_views = String(max_views);
  }

  await redis.hset(`paste:${id}`, data);

  return res.status(201).json({
    id,
    url: `/p/${id}`,
  });
}
