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

  // Validate TTL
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

  // Store paste in Redis (only include optional fields if provided)
  await redis.hset(`paste:${id}`, {
    content,
    created_at: now,
    ...(ttl_seconds ? { expires_at: now + ttl_seconds * 1000 } : {}),
    ...(max_views ? { remaining_views: max_views } : {}),
    views: 0,
  });

  res.status(201).json({
    id,
    url: `${process.env.BASE_URL || "http://localhost:3000"}/p/${id}`,
  });
}
