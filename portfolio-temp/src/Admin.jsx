import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { useContent, saveContent, uploadImage, defaults, uid } from "./content";
import "./Admin.css";

const SECTIONS = {
  education: { label: "Education", main: "title", fields: [["title", "Degree / course"], ["institute", "Institute"], ["location", "Location"], ["duration", "Duration"], ["result", "Result"]] },
  certificates: { label: "Certificates", main: "title", fields: [["title", "Certificate title"], ["institute", "Issued by"], ["duration", "Date / hours"], ["type", "Category"], ["image", "Certificate image", "image"]] },
  skills: { label: "Skills", main: "name", fields: [["name", "Skill name"]] },
  projects: { label: "Projects", main: "title", fields: [["title", "Project title"], ["description", "Description", "area"], ["tech", "Technologies"], ["link", "GitHub or live demo link"]] },
};

const PROFILE_FIELDS = [["name", "Full name"], ["role", "Headline"], ["about", "About me", "area"], ["email", "Email"], ["phone", "Phone"], ["whatsapp", "WhatsApp link"], ["github", "GitHub link"], ["photo", "Profile photo", "image"]];

function Field({ spec, value, onChange }) {
  const [key, label, kind] = spec;
  const [uploading, setUploading] = useState(false);

  const pick = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5_000_000) return alert("Image is over 5 MB. Choose a smaller one.");
    setUploading(true);
    try {
      onChange(key, await uploadImage(file));
    } catch (err) {
      alert("Upload failed: " + err.message);
    }
    setUploading(false);
  };

  return (
    <label className="ad-field">
      <span>{label}</span>
      {kind === "area" ? (
        <textarea rows={5} value={value || ""} onChange={(e) => onChange(key, e.target.value)} />
      ) : kind === "image" ? (
        <div className="ad-image">
          {value && <img src={value} alt="" />}
          <input type="file" accept="image/*" onChange={pick} disabled={uploading} />
          {uploading && <small className="ad-note">Uploading…</small>}
          <input type="text" placeholder="or paste an image path / URL" value={value || ""} onChange={(e) => onChange(key, e.target.value)} />
        </div>
      ) : (
        <input type="text" value={value || ""} onChange={(e) => onChange(key, e.target.value)} />
      )}
    </label>
  );
}

function Overview({ content, commit }) {
  return (
    <>
      <h1>Overview</h1>
      <div className="ad-stats">
        {Object.entries(SECTIONS).map(([k, s]) => {
          const live = content[k].filter((i) => i.published).length;
          return (
            <div className="ad-stat" key={k}>
              <strong>{content[k].length}</strong>
              <span>{s.label}</span>
              <small>{live} published, {content[k].length - live} draft</small>
            </div>
          );
        })}
      </div>
      <p className="ad-note">Every change you save here goes to the database, so all visitors see it.</p>
      <button className="ad-btn ghost" onClick={() => confirm("Reset everything to the original content?") && commit(defaults)}>Reset to original content</button>
    </>
  );
}

function Profile({ content, commit }) {
  const [form, setForm] = useState(content.profile);
  const [saved, setSaved] = useState(false);
  const change = (k, v) => { setSaved(false); setForm({ ...form, [k]: v }); };
  const save = async () => setSaved(await commit({ ...content, profile: form }));
  return (
    <>
      <h1>Profile</h1>
      <div className="ad-form">
        {PROFILE_FIELDS.map((f) => <Field key={f[0]} spec={f} value={form[f[0]]} onChange={change} />)}
        <div className="ad-row">
          <button className="ad-btn" onClick={save}>Save profile</button>
          {saved && <span className="ad-ok">Saved</span>}
        </div>
      </div>
    </>
  );
}

function Manager({ section, content, commit }) {
  const cfg = SECTIONS[section];
  const items = content[section];
  const [editing, setEditing] = useState(null);
  const write = (list) => commit({ ...content, [section]: list });
  const save = async () => {
    const exists = items.some((i) => i.id === editing.id);
    const ok = await write(exists ? items.map((i) => (i.id === editing.id ? editing : i)) : [...items, editing]);
    if (ok) setEditing(null);
  };

  if (editing)
    return (
      <>
        <h1>{items.some((i) => i.id === editing.id) ? "Edit" : "Add"} {cfg.label.toLowerCase()}</h1>
        <div className="ad-form">
          {cfg.fields.map((f) => <Field key={f[0]} spec={f} value={editing[f[0]]} onChange={(k, v) => setEditing({ ...editing, [k]: v })} />)}
          <label className="ad-check">
            <input type="checkbox" checked={editing.published} onChange={(e) => setEditing({ ...editing, published: e.target.checked })} />
            Published (uncheck to keep as draft)
          </label>
          <div className="ad-row">
            <button className="ad-btn" onClick={save}>Save</button>
            <button className="ad-btn ghost" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </div>
      </>
    );

  return (
    <>
      <div className="ad-head">
        <h1>{cfg.label}</h1>
        <button className="ad-btn" onClick={() => setEditing({ id: uid(), published: true })}>Add {cfg.label.toLowerCase().replace(/s$/, "")}</button>
      </div>
      {items.length === 0 && <p className="ad-note">Nothing here yet. Add your first item.</p>}
      <ul className="ad-list">
        {items.map((item, idx) => (
          <li key={item.id}>
            <div className="ad-item">
              <strong>{item[cfg.main]}</strong>
              <span className={`ad-pill ${item.published ? "on" : ""}`}>{item.published ? "Published" : "Draft"}</span>
            </div>
            <div className="ad-row">
              <button className="ad-btn ghost sm" disabled={idx === 0} onClick={() => { const l = [...items]; [l[idx - 1], l[idx]] = [l[idx], l[idx - 1]]; write(l); }}>Up</button>
              <button className="ad-btn ghost sm" onClick={() => write(items.map((i) => (i.id === item.id ? { ...i, published: !i.published } : i)))}>{item.published ? "Unpublish" : "Publish"}</button>
              <button className="ad-btn ghost sm" onClick={() => setEditing(item)}>Edit</button>
              <button className="ad-btn danger sm" onClick={() => confirm(`Delete "${item[cfg.main]}"?`) && write(items.filter((i) => i.id !== item.id))}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });
    if (err) setError(err.message);
    setBusy(false);
  };

  return (
    <div className="ad-center">
      <form className="ad-login" onSubmit={submit}>
        <h1>Admin login</h1>
        <label className="ad-field"><span>Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
        </label>
        <label className="ad-field"><span>Password</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        </label>
        {error && <p className="ad-error">{error}</p>}
        <button className="ad-btn" type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        <a className="ad-view" href="#home">Back to website</a>
      </form>
    </div>
  );
}

function Dashboard({ email }) {
  const content = useContent();
  const [tab, setTab] = useState("overview");
  const [toast, setToast] = useState(null);

  const commit = async (next) => {
    setToast({ ok: true, text: "Saving…" });
    const result = await saveContent(next);
    setToast(result.ok ? { ok: true, text: "Saved to database" } : { ok: false, text: "Could not save: " + result.error });
    setTimeout(() => setToast(null), 4000);
    return result.ok;
  };

  const tabs = [["overview", "Overview"], ["profile", "Profile"], ...Object.entries(SECTIONS).map(([k, s]) => [k, s.label])];

  return (
    <div className="admin">
      <aside className="ad-side">
        <a className="ad-logo" href="#home">Utshab<span>.</span> <small>admin</small></a>
        <a className="ad-view" href="#home">View website ↗</a>
        <nav>
          {tabs.map(([k, label]) => (
            <button key={k} className={tab === k ? "active" : ""} onClick={() => setTab(k)}>{label}</button>
          ))}
        </nav>
        <div className="ad-user">
          <small>{email}</small>
          <button className="ad-btn ghost sm" onClick={() => supabase.auth.signOut()}>Sign out</button>
        </div>
      </aside>
      <main className="ad-main">
        {toast && <div className={`ad-toast ${toast.ok ? "" : "bad"}`} role="status">{toast.text}</div>}
        {tab === "overview" && <Overview content={content} commit={commit} />}
        {tab === "profile" && <Profile content={content} commit={commit} />}
        {SECTIONS[tab] && <Manager key={tab} section={tab} content={content} commit={commit} />}
      </main>
    </div>
  );
}

export default function Admin() {
  const [session, setSession] = useState(undefined);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  if (session === undefined) return <div className="ad-center"><p className="ad-note">Loading…</p></div>;
  if (!session) return <Login />;
  return <Dashboard email={session.user.email} />;
}