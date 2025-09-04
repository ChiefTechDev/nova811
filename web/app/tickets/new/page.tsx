"use client";
import { useMemo, useState } from "react";

export default function NewTicketPage() {
  const [ticketNumber, setTicketNumber] = useState("");
  const [organization, setOrganization] = useState("");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [status, setStatus] = useState<"Open"|"Closed"|"Expired">("Open");
  const headers = useMemo(() => {
		if (typeof window !== "undefined") {
			const token = localStorage.getItem("token") ?? "";
			return { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
		}
		return { Authorization: `Bearer no token`, "Content-Type": "application/json" };
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const createdAt = new Date().toISOString();
    const r = await fetch("/api/tickets", {
      method: "POST",
      headers,
      body: JSON.stringify({ ticketNumber, organization, location, notes, expiresAt, createdAt, status })
    });
    if (!r.ok) {
      alert(await r.text());
    } else {
      window.location.href = "/tickets";
    }
  }

  return (
    <form onSubmit={submit} style={{ display: "grid", gap: 12, maxWidth: 640 }}>
      <h2>New Ticket</h2>
      <label>Ticket #<input required value={ticketNumber} onChange={e=>setTicketNumber(e.target.value)} style={{ width: "100%" }} /></label>
      <label>Organization<input required value={organization} onChange={e=>setOrganization(e.target.value)} style={{ width: "100%" }} /></label>
      <label>Location<input required value={location} onChange={e=>setLocation(e.target.value)} style={{ width: "100%" }} /></label>
      <label>Notes<textarea value={notes} onChange={e=>setNotes(e.target.value)} style={{ width: "100%" }} rows={3} /></label>
      <label>Expires At<input required type="datetime-local" value={expiresAt} onChange={e=>setExpiresAt(e.target.value)} /></label>
      <label>Status
        <select value={status} onChange={e=>setStatus(e.target.value as any)}>
          <option>Open</option><option>Closed</option><option>Expired</option>
        </select>
      </label>
      <div style={{ display:"flex", gap: 8 }}>
        <button type="submit">Create</button>
        <a href="/tickets"><button type="button">Cancel</button></a>
      </div>
    </form>
  );
}
