import { useState, useEffect } from "react";
import Link from "next/link";

export default function Posts() {
  const [posts, setPosts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState(null);

  useEffect(() => {
    fetch("/api/posts")
      .then(async (res) => {
        if (res.status === 401) return setStatus("unauthenticated");
        if (res.status === 403) return setStatus("forbidden");
        if (!res.ok) return setStatus("error");
        const data = await res.json();
        setPosts(data);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setFormError(null);
    setCreating(true);

    try {
      const response = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content }),
      });

      const body = await response.json();

      if (!response.ok) {
        setFormError(body.message);
        return;
      }

      setPosts((prev) => [body, ...prev]);
      setTitle("");
      setContent("");
    } finally {
      setCreating(false);
    }
  }

  return (
    <main className="flex-1 bg-neutral-50 px-6 py-12">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-bold text-neutral-800 mb-8">Posts</h1>

        {status === "loading" && (
          <p className="text-neutral-400 text-sm">Loading…</p>
        )}

        {status === "unauthenticated" && (
          <p className="text-neutral-500 text-sm">
            You need to{" "}
            <Link href="/login" className="underline text-neutral-800">
              sign in
            </Link>{" "}
            to view your posts.
          </p>
        )}

        {status === "forbidden" && (
          <p className="text-neutral-500 text-sm">
            Your account needs to be activated before you can access posts.
            Check your email for an activation link.
          </p>
        )}

        {status === "error" && (
          <p className="text-red-600 text-sm">Something went wrong. Try again later.</p>
        )}

        {status === "ready" && (
          <>
            <form
              onSubmit={handleCreate}
              className="mb-10 bg-white rounded-xl border border-neutral-200 p-6 shadow-sm flex flex-col gap-4"
            >
              <h2 className="text-base font-semibold text-neutral-800">
                New post
              </h2>

              {formError && (
                <p className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                  {formError}
                </p>
              )}

              <div className="flex flex-col gap-1">
                <label
                  className="text-sm font-medium text-neutral-700"
                  htmlFor="title"
                >
                  Title
                </label>
                <input
                  id="title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-500 focus:ring-2 focus:ring-neutral-200 transition"
                  placeholder="Post title"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  className="text-sm font-medium text-neutral-700"
                  htmlFor="content"
                >
                  Content
                </label>
                <textarea
                  id="content"
                  rows={4}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-500 focus:ring-2 focus:ring-neutral-200 transition resize-none"
                  placeholder="Write something…"
                />
              </div>

              <button
                type="submit"
                disabled={creating}
                className="self-end rounded-lg bg-neutral-800 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-700 disabled:opacity-50 transition"
              >
                {creating ? "Publishing…" : "Publish"}
              </button>
            </form>

            {posts.length === 0 ? (
              <p className="text-neutral-400 text-sm">No posts yet.</p>
            ) : (
              <ul className="flex flex-col gap-4">
                {posts.map((post) => (
                  <li
                    key={post.id}
                    className="bg-white rounded-xl border border-neutral-200 p-6 shadow-sm"
                  >
                    <h2 className="text-lg font-semibold text-neutral-800 mb-1">
                      {post.title}
                    </h2>
                    {post.content && (
                      <p className="text-neutral-600 text-sm whitespace-pre-wrap">
                        {post.content}
                      </p>
                    )}
                    <p className="mt-3 text-xs text-neutral-400">
                      {new Date(post.created_at).toLocaleString()}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </main>
  );
}
