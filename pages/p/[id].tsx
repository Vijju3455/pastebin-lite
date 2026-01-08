/*export async function getServerSideProps({ params }) {
  const res = await fetch(`${process.env.BASE_URL}/api/pastes/${params.id}`);
  if (!res.ok) return { notFound: true };

  const data = await res.json();
  return { props: { content: data.content } };
}

export default function Paste({ content }) {
  return <pre>{content}</pre>;
}
*/

/*import { GetServerSideProps } from "next";
import { redis } from "@/lib/redis";

type Paste = {
  content: string;
};

export default function PastePage({ paste }: { paste: Paste | null }) {
  if (!paste) return <div>Paste not found</div>;
  return (
    <div>
      <h1>Your Paste</h1>
      <pre>{paste.content}</pre>
    </div>
  );
}

// pages/p/[id].tsx
export async function getServerSideProps({ params }) {
  const { id } = params;

  // fetch the paste as a hash
  const pasteRaw = await redis.hgetall(`paste:${id}`);

  if (!pasteRaw || !pasteRaw.content) {
    return { notFound: true };
  }

  // convert to proper types
  const paste = {
    content: pasteRaw.content,
    expires_at: pasteRaw.expires_at ? Number(pasteRaw.expires_at) : null,
    remaining_views: pasteRaw.remaining_views ? Number(pasteRaw.remaining_views) : null,
  };

  return { props: { paste } };
}
*/

// cspell:ignore hgetall hincrby
import { GetServerSideProps } from "next";
import { redis } from "@/lib/redis";

type Paste = {
  content: string;
};

export default function PastePage({ paste }: { paste: Paste | null }) {
  if (!paste) {
    return <h1>404 – Paste not found</h1>;
  }

  return (
    <main style={{ padding: "2rem", fontFamily: "monospace" }}>
      <h1>Your Paste</h1>
      <pre>{paste.content}</pre>
    </main>
  );
}

export const getServerSideProps: GetServerSideProps = async ({ params }) => {
  const id = params?.id;

  if (typeof id !== "string") {
    return { notFound: true };
  }

  const key = `paste:${id}`;
  const paste = await redis.hgetall<Record<string, string>>(key);

  if (!paste || !paste.content) {
    return { notFound: true };
  }

  const now = Date.now();

  if (paste.expires_at && now > Number(paste.expires_at)) {
    return { notFound: true };
  }

  if (paste.max_views) {
    const usedViews = Number(paste.views || "0");
    const maxViews = Number(paste.max_views);

    if (usedViews >= maxViews) {
      return { notFound: true };
    }

    await redis.hincrby(key, "views", 1);
  }

  return {
    props: {
      paste: {
        content: paste.content,
      },
    },
  };
};

