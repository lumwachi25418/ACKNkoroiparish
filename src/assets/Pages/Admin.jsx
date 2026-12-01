import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest, getAssetUrl } from "../lib/api";

const emptyDraft = {
  title: "",
  description: "",
  location: "",
  starts_at: "",
  ends_at: "",
  poster_url: "",
};

function localDateTime(value) {
  const date = new Date(value);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

function Admin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signedIn, setSignedIn] = useState(false);
  const [checking, setChecking] = useState(true);
  const [tab, setTab] = useState("events");
  const [events, setEvents] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [draft, setDraft] = useState(emptyDraft);
  const [editingId, setEditingId] = useState(null);
  const [posterFile, setPosterFile] = useState(null);
  const [galleryFile, setGalleryFile] = useState(null);
  const [galleryAlt, setGalleryAlt] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadContent() {
    const [allEvents, images] = await Promise.all([
      apiRequest("/events"),
      apiRequest("/gallery"),
    ]);
    setEvents(allEvents);
    setGallery(images);
  }

  useEffect(() => {
    apiRequest("/admin/me")
      .then(async (admin) => {
        setEmail(admin.email);
        setSignedIn(true);
        try {
          await loadContent();
        } catch (loadError) {
          setError(loadError.message);
        }
      })
      .catch(() => setSignedIn(false))
      .finally(() => setChecking(false));
  }, []);

  function resetDraft() {
    setDraft(emptyDraft);
    setEditingId(null);
    setPosterFile(null);
  }

  async function handleLogin(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const admin = await apiRequest("/admin/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setEmail(admin.email);
      setPassword("");
      setSignedIn(true);
      loadContent().catch((loadError) => setError(loadError.message));
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    setBusy(true);
    setError("");
    try {
      await apiRequest("/admin/logout", { method: "POST" });
      setSignedIn(false);
      setEvents([]);
      setGallery([]);
      resetDraft();
    } catch (logoutError) {
      setError(logoutError.message);
    } finally {
      setBusy(false);
    }
  }

  async function uploadImage(file) {
    const formData = new FormData();
    formData.set("image", file);
    const result = await apiRequest("/admin/upload", {
      method: "POST",
      body: formData,
    });
    return result.image_url;
  }

  async function saveEvent(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const posterUrl = posterFile ? await uploadImage(posterFile) : draft.poster_url;
      const payload = {
        ...draft,
        starts_at: new Date(draft.starts_at).toISOString(),
        ends_at: new Date(draft.ends_at).toISOString(),
        poster_url: posterUrl,
      };
      await apiRequest(editingId ? `/admin/events/${editingId}` : "/admin/events", {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });
      resetDraft();
      await loadContent();
      setMessage(editingId ? "Event updated." : "Event created.");
    } catch (saveError) {
      setError(saveError.message || "Enter valid event dates.");
    } finally {
      setBusy(false);
    }
  }

  function startEditing(event) {
    setDraft({
      title: event.title,
      description: event.description,
      location: event.location,
      starts_at: localDateTime(event.starts_at),
      ends_at: localDateTime(event.ends_at),
      poster_url: event.poster_url,
    });
    setEditingId(event.id);
    setPosterFile(null);
    setError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteEvent(event) {
    if (!window.confirm(`Delete "${event.title}"? This cannot be undone.`)) return;
    setError("");
    setMessage("");
    try {
      await apiRequest(`/admin/events/${event.id}`, { method: "DELETE" });
      if (editingId === event.id) resetDraft();
      await loadContent();
      setMessage("Event deleted.");
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  async function addGalleryImage(event) {
    event.preventDefault();
    if (!galleryFile) {
      setError("Choose a gallery image first.");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const imageUrl = await uploadImage(galleryFile);
      await apiRequest("/admin/gallery", {
        method: "POST",
        body: JSON.stringify({ image_url: imageUrl, alt_text: galleryAlt }),
      });
      setGalleryFile(null);
      setGalleryAlt("");
      event.target.reset();
      await loadContent();
      setMessage("Gallery photo added.");
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setBusy(false);
    }
  }

  async function deleteGalleryImage(image) {
    if (!window.confirm("Remove this photo from the home-page gallery?")) return;
    setError("");
    setMessage("");
    try {
      await apiRequest(`/admin/gallery/${image.id}`, { method: "DELETE" });
      await loadContent();
      setMessage("Gallery photo removed.");
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  if (checking) {
    return <main className="grid min-h-screen place-items-center text-gray-600">Checking sign-in…</main>;
  }

  if (!signedIn) {
    return (
      <main className="grid min-h-screen place-items-center bg-gray-50 px-5 py-12">
        <form onSubmit={handleLogin} className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg ring-1 ring-gray-100">
          <Link to="/" className="text-sm font-semibold text-green-800 hover:underline">← Back to parish website</Link>
          <p className="mt-8 text-sm font-bold uppercase tracking-[0.18em] text-amber-700">Staff access</p>
          <h1 className="mt-2 text-3xl font-bold text-green-950">Parish content manager</h1>
          <p className="mt-3 leading-6 text-gray-600">Sign in to update event notices and home-page gallery photos.</p>
          {error && <p role="alert" className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
          <label className="mt-6 block text-sm font-semibold text-gray-800">
            Email
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal"
            />
          </label>
          <label className="mt-4 block text-sm font-semibold text-gray-800">
            Password
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal"
            />
          </label>
          <button disabled={busy} className="mt-6 w-full rounded-lg bg-green-800 px-4 py-3 font-semibold text-white hover:bg-green-900 disabled:opacity-60">
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </main>
    );
  }

  const inputStyle = "mt-2 w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm";
  const labelStyle = "block text-sm font-semibold text-gray-800";

  return (
    <main className="min-h-screen bg-gray-50 px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link to="/" className="text-sm font-semibold text-green-800 hover:underline">← Parish website</Link>
            <h1 className="mt-3 text-3xl font-extrabold text-green-950">Content manager</h1>
            <p className="mt-1 text-sm text-gray-600">Signed in as {email || "parish administrator"}</p>
          </div>
          <button onClick={handleLogout} disabled={busy} className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 hover:bg-gray-100 disabled:opacity-60">
            Sign out
          </button>
        </div>

        {(error || message) && (
          <p role={error ? "alert" : "status"} className={`mt-6 rounded-xl p-4 ${error ? "bg-red-50 text-red-800" : "bg-green-50 text-green-900"}`}>
            {error || message}
          </p>
        )}

        <div className="mt-8 flex gap-2 border-b border-gray-200">
          {["events", "gallery"].map((section) => (
            <button key={section} type="button" onClick={() => setTab(section)} aria-pressed={tab === section} className={`px-4 py-3 text-sm font-semibold capitalize ${tab === section ? "border-b-2 border-green-800 text-green-900" : "text-gray-500 hover:text-gray-900"}`}>
              {section === "events" ? `Events (${events.length})` : `Gallery (${gallery.length})`}
            </button>
          ))}
        </div>

        {tab === "events" ? (
          <div className="grid gap-8 py-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <form onSubmit={saveEvent} className="h-fit rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
              <h2 className="text-xl font-bold text-green-950">{editingId ? "Edit event" : "Add an event"}</h2>
              <p className="mt-2 text-sm leading-6 text-gray-600">Expired events automatically appear in the Past events list based on their end date.</p>
              <label className={`${labelStyle} mt-5`}>
                Event title
                <input className={inputStyle} maxLength="160" required value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} />
              </label>
              <label className={`${labelStyle} mt-4`}>
                Description
                <textarea className={inputStyle} rows="4" maxLength="5000" value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} />
              </label>
              <label className={`${labelStyle} mt-4`}>
                Location
                <input className={inputStyle} maxLength="240" value={draft.location} onChange={(event) => setDraft({ ...draft, location: event.target.value })} />
              </label>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className={labelStyle}>
                  Starts
                  <input type="datetime-local" className={inputStyle} required value={draft.starts_at} onChange={(event) => setDraft({ ...draft, starts_at: event.target.value })} />
                </label>
                <label className={labelStyle}>
                  Ends
                  <input type="datetime-local" className={inputStyle} required value={draft.ends_at} onChange={(event) => setDraft({ ...draft, ends_at: event.target.value })} />
                </label>
              </div>
              <label className={`${labelStyle} mt-4`}>
                Poster image (JPEG, PNG, or WebP; up to 8 MB)
                <input type="file" accept="image/jpeg,image/png,image/webp" className={`${inputStyle} file:mr-3 file:rounded-md file:border-0 file:bg-green-50 file:px-3 file:py-2`} onChange={(event) => setPosterFile(event.target.files?.[0] || null)} />
              </label>
              {draft.poster_url && (
                <img src={getAssetUrl(draft.poster_url)} alt="Current event poster" className="mt-4 max-h-48 rounded-lg object-contain" />
              )}
              <div className="mt-6 flex flex-wrap gap-3">
                <button disabled={busy} className="rounded-lg bg-green-800 px-5 py-2.5 font-semibold text-white hover:bg-green-900 disabled:opacity-60">
                  {busy ? "Saving…" : editingId ? "Save changes" : "Publish event"}
                </button>
                {editingId && <button type="button" onClick={resetDraft} className="rounded-lg border border-gray-300 px-5 py-2.5 font-semibold text-gray-700">Cancel edit</button>}
              </div>
            </form>

            <section aria-label="Existing events">
              <h2 className="mb-4 text-xl font-bold text-green-950">All events</h2>
              {events.length === 0 && <p className="rounded-xl bg-white p-6 text-gray-600">No events have been added yet.</p>}
              <div className="space-y-3">
                {events.map((event) => {
                  const expired = event.status === "past";
                  return (
                    <article key={event.id} className="flex flex-wrap items-start justify-between gap-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
                      <div className="min-w-0">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${expired ? "bg-gray-100 text-gray-600" : "bg-green-50 text-green-800"}`}>{expired ? "Past" : "Upcoming"}</span>
                        <h3 className="mt-3 font-bold text-gray-900">{event.title}</h3>
                        <p className="mt-1 text-sm text-gray-600">{new Date(event.starts_at).toLocaleString()}</p>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => startEditing(event)} className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold hover:bg-gray-50">Edit</button>
                        <button onClick={() => deleteEvent(event)} className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">Delete</button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </div>
        ) : (
          <div className="py-8">
            <form onSubmit={addGalleryImage} className="grid gap-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100 md:grid-cols-[1fr_1.2fr_auto] md:items-end">
              <label className={labelStyle}>
                Choose photo (JPEG, PNG, or WebP; up to 8 MB)
                <input type="file" accept="image/jpeg,image/png,image/webp" required className={`${inputStyle} file:mr-3 file:rounded-md file:border-0 file:bg-green-50 file:px-3 file:py-2`} onChange={(event) => setGalleryFile(event.target.files?.[0] || null)} />
              </label>
              <label className={labelStyle}>
                Photo description
                <input className={inputStyle} maxLength="240" required value={galleryAlt} onChange={(event) => setGalleryAlt(event.target.value)} placeholder="Choir singing during Sunday service" />
              </label>
              <button disabled={busy} className="rounded-lg bg-green-800 px-5 py-2.5 font-semibold text-white hover:bg-green-900 disabled:opacity-60">{busy ? "Uploading…" : "Add photo"}</button>
            </form>
            {gallery.length === 0 ? (
              <p className="mt-6 rounded-xl bg-white p-6 text-gray-600">No managed gallery photos yet. Add a photo above to show it in the home-page slideshow.</p>
            ) : (
              <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {gallery.map((image) => (
                  <article key={image.id} className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-100">
                    <img src={getAssetUrl(image.image_url)} alt={image.alt_text} className="aspect-[4/3] w-full object-cover" />
                    <div className="flex items-center justify-between gap-3 p-4">
                      <p className="text-sm text-gray-700">{image.alt_text}</p>
                      <button onClick={() => deleteGalleryImage(image)} className="shrink-0 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">Remove</button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

export default Admin;
