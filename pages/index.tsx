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
import { useRouter } from "next/router";
import { useState } from "react";

export default function Home() {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [pasteUrl, setPasteUrl] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const res = await fetch("/api/pastes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    });

    const data = await res.json();

    // ✅ Build URL (NO base URL)
    const url = `/p/${data.id}`;

    // ✅ Show URL on page
    setPasteUrl(url);
  };

  return (
    <div>
      <h1>Create Paste</h1>

      <form onSubmit={handleSubmit}>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={10}
          cols={50}
        />
        <br />
        <button type="submit">Create Paste</button>
      </form>

      {/* ✅ PRINT & CLICK URL */}
      {pasteUrl && (
        <div style={{ marginTop: "20px" }}>
          <p>Paste URL:</p>
          <a href={pasteUrl} target="_blank" rel="noopener noreferrer">
            {pasteUrl}
          </a>
        </div>
      )}
    </div>
  );
}

