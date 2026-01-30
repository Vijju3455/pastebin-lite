# Pastebin-Lite

A simple Pastebin-like application built with Next.js, allowing users to create text pastes with optional time-based expiry (TTL) and view-count limits. Users can share a link to view the paste, and once constraints are met, the paste becomes unavailable.

## Run locally

1. Clone the repository.
2. Install dependencies: `npm install`
3. Set up environment variables:
   - `UPSTASH_REDIS_REST_URL`: Your Upstash Redis REST URL
   - `UPSTASH_REDIS_REST_TOKEN`: Your Upstash Redis REST token
4. Run the development server: `npm run dev`
5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Persistence

Uses Upstash Redis for persistent storage. Redis is chosen for its key-value store capabilities, which allow efficient storage and retrieval of paste data with expiry and view count management. It survives across serverless requests on platforms like Vercel.

## Important Design Decisions

- **Framework**: Next.js with TypeScript for type safety and serverless API routes.
- **Storage**: Pastes are stored as hash objects in Redis, with keys prefixed by paste ID. Each paste includes content, created_at timestamp, views count, ttl_seconds, and max_views.
- **Expiry Logic**: For TTL, the creation time is stored, and on fetch, the current time (or test time if in TEST_MODE) is compared against created_at + ttl_seconds * 1000. For view limits, the views counter is incremented on each successful fetch, and checked against max_views.
- **Constraints Handling**: If both TTL and max_views are set, the paste is unavailable when either constraint triggers. Unavailable pastes return 404 for both API and HTML views.
- **Deterministic Testing**: In TEST_MODE=1, the `x-test-now-ms` header overrides system time for expiry checks.
- **Security**: Paste content is rendered safely in HTML view using a `<pre>` tag with text content (no script execution).
- **Error Handling**: Invalid inputs return 4xx with JSON errors; unavailable pastes return 404.
- **Deployment**: Designed for Vercel serverless, with no global state reliance.
