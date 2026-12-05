import { useEffect, useState } from "react";
import {
  ApiError,
  Category,
  LinkData,
  createLink,
  getCategories,
  lookupLink,
  updateLink,
} from "@/utils/api";
import { DEFAULT_BASE_URL, getSettings, saveSettings } from "@/utils/settings";

type View = "loading" | "form" | "settings";

export default function App() {
  const [view, setView] = useState<View>("loading");

  // settings
  const [baseUrl, setBaseUrl] = useState(DEFAULT_BASE_URL);
  const [token, setToken] = useState("");

  // form
  const [tabUrl, setTabUrl] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [existing, setExisting] = useState<LinkData | null>(null);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    (async () => {
      const settings = await getSettings();
      setBaseUrl(settings.baseUrl);
      setToken(settings.token);

      if (!settings.token) {
        setView("settings");
        return;
      }

      const [tab] = await browser.tabs.query({
        active: true,
        currentWindow: true,
      });
      const url = tab?.url ?? "";
      setTabUrl(url);
      setTitle(tab?.title ?? "");

      try {
        const [cats, found] = await Promise.all([
          getCategories(),
          url ? lookupLink(url) : Promise.resolve(null),
        ]);
        setCategories(cats);
        if (found) {
          setExisting(found);
          setTitle(found.title ?? "");
          setDescription(found.description ?? "");
          setCategoryId(found.categoryId ?? "");
        }
        setView("form");
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) {
          setError("Token rejected. Check settings.");
          setView("settings");
        } else {
          setError(e instanceof Error ? e.message : "Failed to load");
          setView("form");
        }
      }
    })();
  }, []);

  const handleSaveSettings = async () => {
    await saveSettings({ baseUrl, token });
    window.location.reload();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (existing) {
        await updateLink(existing.id, {
          title,
          description,
          categoryId: categoryId || null,
        });
      } else {
        await createLink({
          url: tabUrl,
          title,
          description,
          categoryId: categoryId || undefined,
        });
      }
      setSaved(true);
      setTimeout(() => window.close(), 900);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setBusy(false);
    }
  };

  if (view === "loading") {
    return <div className="app center muted">Loading…</div>;
  }

  if (view === "settings") {
    return (
      <div className="app">
        <header>
          <span className="brand"><i className="mark" aria-hidden="true" />pocket<span className="brand-soft">links</span></span>
          <span className="header-note">Settings</span>
        </header>
        {error && <div className="error">{error}</div>}
        <label>Server URL</label>
        <input
          value={baseUrl}
          onChange={(e) => setBaseUrl(e.target.value)}
          placeholder={DEFAULT_BASE_URL}
        />
        <label>API token</label>
        <input
          type="password"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="plk_…"
        />
        <p className="hint muted">
          Generate a token on your Profile page in the web app.
        </p>
        <button className="primary" onClick={handleSaveSettings}>
          Save
        </button>
      </div>
    );
  }

  return (
    <div className="app">
      <header>
        <span className="brand"><i className="mark" aria-hidden="true" />pocket<span className="brand-soft">links</span></span>
        <button className="ghost" onClick={() => setView("settings")}>
          Settings
        </button>
      </header>

      {existing && (
        <div className="pill">Already <mark>saved</mark>. You&rsquo;re editing the saved link.</div>
      )}
      {error && <div className="error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <label>URL</label>
        <input value={tabUrl} readOnly className="muted" />

        <label>Title</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <label>Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
        />

        <label>Category</label>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
        >
          <option value="">No category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <button className="primary" type="submit" disabled={busy || saved}>
          {saved ? "Saved" : busy ? "Saving…" : existing ? "Update" : "Save"}
        </button>
      </form>
    </div>
  );
}
