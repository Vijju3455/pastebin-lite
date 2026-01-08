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

import { GetServerSideProps } from "next";
import { redis } from "@/lib/redis";

type Paste = {
  content: string;
};

type PageProps = {
  paste: Paste | null;
};

export default function PastePage({ paste }: PageProps) {
  if (!paste) return <div>Paste not found</div>;

  return (
    <div>
      <h1>Your Paste</h1>
      <pre>{paste.content}</pre>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps<PageProps> = async ({ params }) => {
  // ✅ Safely extract id
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id;
  if (!id) return { notFound: true };

  // ✅ Fetch Redis hash
  const pasteRaw = await redis.hgetall(`paste:${id}`);

  // Redis may return empty object
  if (!pasteRaw || typeof pasteRaw.content !== "string") {
    return { notFound: true };
  }

  // ✅ Only return what the page needs
  const paste: Paste = {
    content: pasteRaw.content,
  };

  return {
    props: { paste },
  };
};

