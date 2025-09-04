"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function EditTicket() {
  const { id } = useParams<{ id: string }>();
  const [headers, setHeaders] = useState<{ [k: string]: string }>({});
  const [form, setForm] = useState<any>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token") ?? "";
      setHeaders({ Authorization: `Bearer ${token}`, "Content-Type": "application/json" });
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      if (!headers.Authorization || !id) return;
      const r = await fetch(`/api/tickets/${id}`, { headers });
      if (!r.ok) { setErr(await r.text()); return; }
      const t = await r.json();
      setForm({
        ticketNumber: t.ticketNumber,
        organization: t.organization,
        status: t.status,
        createdAt: new Date(t.createdAt).toISOString().slice(0,16),
        expiresAt: new Date(t.expiresAt).toISOString().slice(0,16),
        location: t.location,
        notes: t.notes
      });
    };
    load();
  }, [headers, id]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!id) return;
    const body = {
      ...form,
      createdAt: new Date(form.createdAt).toISOString(),
      expiresAt: new Date(form.expiresAt).toISOString()
    };
    const r = await fetch(`/api/tickets/${id}`, { method: "PUT", headers, body: JSON.stringify(body) });
    if (!r.ok) { alert(await r.text()); return; }
    window.location.href = `/tickets/${id}`;
  }

  if (!form) return <p>Loading...</p>;

  return (
    <form onSubmit={submit} style={{ display: "grid", gap: 12, maxWidth: 640 }}>
      <h2>Edit Ticket</h2>
      {err && <p style={{ color:"crimson" }}>{err}</p>}
      <label>Ticket #<input required value={form.ticketNumber} onChange={e=>setForm({...form, ticketNumber:e.target.value})} /></label>
      <label>Organization<input required value={form.organization} onChange={e=>setForm({...form, organization:e.target.value})} /></label>
      <label>Status
        <select value={form.status} onChange={e=>setForm({...form, status:e.target.value})}>
          <option>Open</option><option>Closed</option><option>Expired</option>
        </select>
      </label>
      <label>Created At<input type="datetime-local" value={form.createdAt} onChange={e=>setForm({...form, createdAt:e.target.value})} /></label>
      <label>Expires At<input type="datetime-local" value={form.expiresAt} onChange={e=>setForm({...form, expiresAt:e.target.value})} /></label>
      <label>Location<input required value={form.location} onChange={e=>setForm({...form, location:e.target.value})} /></label>
      <label>Notes<textarea rows={3} value={form.notes} onChange={e=>setForm({...form, notes:e.target.value})} /></label>
      <div style={{ display:"flex", gap:8 }}>
        <button type="submit">Save</button>
        <a href={`/tickets/${id}`}><button type="button">Cancel</button></a>
      </div>
    </form>
  );
}
