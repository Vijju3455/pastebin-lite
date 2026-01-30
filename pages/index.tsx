/* import { useState } from "react";

export default function Home() {
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");

  async function createPaste() {
    const res = await fetch("/api/pastes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: text }),
    });
    const data = await res.json();
    setUrl(data.url);
  }

  return (
    <main>
      <textarea value={text} onChange={(e) => setText(e.target.value)} />
      <button onClick={createPaste}>Create Paste</button>
      {url && <p><a href={url}>{url}</a></p>}
    </main>
  );
}
*/
import { useState } from "react";

export default function Home() {
  const [content, setContent] = useState("");
  const [ttl, setTtl] = useState("");
  const [views, setViews] = useState("");

  async function createPaste() {
    const res = await fetch("/api/pastes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content,
        ttl_seconds: ttl ? Number(ttl) : undefined,
        max_views: views ? Number(views) : undefined,
      }),
    });

    const data = await res.json();
    if (data.url) window.location.href = data.url;
  }

  return (
    <div style={{ padding: 20 }}>
      <textarea
        rows={6}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Enter text"
      />
      <br />
      <input placeholder="TTL (seconds)" onChange={(e) => setTtl(e.target.value)} />
      <br />
      <input placeholder="Max views" onChange={(e) => setViews(e.target.value)} />
      <br />
      <button onClick={createPaste}>Create Paste</button>
    </div>
  );
}
