import { useEffect, useState } from "react";
import { createLink, deleteLink, fetchLinks } from "./api";

const emptyForm = { title: "", url: "" };

function hostname(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export default function App() {
  const [links, setLinks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");

  useEffect(() => {
    let ignore = false;

    fetchLinks()
      .then((data) => {
        if (!ignore) setLinks(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);

    try {
      const link = await createLink(form);
      setLinks((current) => [link, ...current]);
      setForm(emptyForm);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    setError("");
    setDeletingId(id);
    const previous = links;
    setLinks((current) => current.filter((link) => link.id !== id));

    try {
      await deleteLink(id);
    } catch (err) {
      setLinks(previous);
      setError(err.message);
    } finally {
      setDeletingId("");
    }
  }

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-xl flex-col px-5 py-12 sm:px-6">
      <header className="mb-8">
        <p className="text-xs font-semibold tracking-[0.22em] text-[#8a5a2b] uppercase">
          Bookmark saver
        </p>
        <h1 className="mt-2 font-['Newsreader',serif] text-5xl leading-none font-medium tracking-tight text-[#1f1a14]">
          QuickLink
        </h1>
        <p className="mt-3 max-w-md text-lg text-[#5e5348]">
          Keep a short list of pages you want to open again.
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#e4d6c2] bg-[#fbf7ef] p-5 shadow-[0_16px_40px_rgba(80,52,24,0.06)]"
      >
        <div className="grid gap-4">
          <label className="grid gap-1.5 text-sm font-semibold text-[#3d342b]">
            Title
            <input
              name="title"
              value={form.title}
              onChange={updateField}
              placeholder="Project notes"
              required
              className="rounded-lg border border-[#ddcfbb] bg-white px-3 py-2.5 text-base font-normal text-[#1f1a14] outline-none placeholder:text-[#a89886] focus:border-[#1f4d3a]"
            />
          </label>
          <label className="grid gap-1.5 text-sm font-semibold text-[#3d342b]">
            URL
            <input
              name="url"
              type="url"
              value={form.url}
              onChange={updateField}
              placeholder="https://example.com"
              required
              className="rounded-lg border border-[#ddcfbb] bg-white px-3 py-2.5 text-base font-normal text-[#1f1a14] outline-none placeholder:text-[#a89886] focus:border-[#1f4d3a]"
            />
          </label>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="mt-4 rounded-lg bg-[#1f4d3a] px-4 py-2.5 text-sm font-semibold text-[#f6f1e7] transition hover:bg-[#173c2d] disabled:cursor-wait disabled:opacity-70"
        >
          {saving ? "Saving…" : "Save link"}
        </button>
      </form>

      {error ? (
        <p className="mt-4 rounded-lg border border-[#efc7b8] bg-[#fff4ef] px-3 py-2 text-sm text-[#8c3b24]" role="alert">
          {error}
        </p>
      ) : null}

      <section className="mt-8">
        <h2 className="font-['Newsreader',serif] text-2xl font-medium text-[#1f1a14]">Saved links</h2>
        {loading ? <p className="mt-4 text-[#6d6256]">Loading links…</p> : null}
        {!loading && links.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-[#d8c7b0] px-4 py-6 text-[#6d6256]">
            Nothing saved yet. Add a title and URL above.
          </p>
        ) : null}
        <ul className="mt-4 grid gap-3">
          {links.map((link) => (
            <li
              key={link.id}
              className="flex items-start justify-between gap-4 rounded-xl border border-[#e4d6c2] bg-[#fbf7ef]/80 px-4 py-3"
            >
              <div className="min-w-0">
                <a
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block truncate font-semibold text-[#1f1a14] underline decoration-[#c4a27a] underline-offset-4 hover:text-[#1f4d3a]"
                >
                  {link.title}
                </a>
                <p className="mt-1 truncate text-sm text-[#6d6256]">{hostname(link.url)}</p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(link.id)}
                disabled={deletingId === link.id}
                className="shrink-0 rounded-md px-2 py-1 text-sm font-semibold text-[#8c3b24] hover:bg-[#f6e4da] disabled:opacity-60"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
