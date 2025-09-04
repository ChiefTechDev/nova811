"use client";

import { useEffect, useMemo, useState } from "react";

type User = { sub: string; email: string; role: "admin" | "contractor"; organization?: string | null };
type Ticket = {
  _id: string;
  ticketNumber: string;
  organization: string;
  status: "Open" | "Closed" | "Expired";
  createdAt: string;
  expiresAt: string;
  location: string;
  notes: string;
  owner: string;
  renewals: { date: string; by: string }[];
};

export default function TicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [me, setMe] = useState<User | null>(null);
  const [err, setErr] = useState("");
  const [headers, setHeaders] = useState<Record<string, string>>({});

  // Prepare headers only in the browser
  useEffect(() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token") ?? "";
      setHeaders({
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      });
    }
  }, []);

  const isReady = useMemo(() => Boolean(headers.Authorization), [headers]);

  async function load() {
    try {
      if (!isReady) return;

      const meResp = await fetch("/api/auth/me", { headers });
      if (!meResp.ok) throw new Error("Not authenticated");
      const meData = await meResp.json();
      setMe(meData);

      const r = await fetch("/api/tickets", { headers });
      if (!r.ok) throw new Error(await r.text());
      setTickets(await r.json());
    } catch (e: any) {
      setErr(e.message ?? "Failed to load tickets");
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isReady]);

  async function renew(id: string) {
    const r = await fetch(`/api/tickets/${id}/renew`, { method: "PATCH", headers });
    if (r.ok) load();
  }

  async function closeTicket(id: string) {
    const r = await fetch(`/api/tickets/${id}/close`, { method: "PATCH", headers });
    if (r.ok) load();
  }

  async function importTickets() {
    const r = await fetch(`/api/tickets/import`, { method: "POST", headers });
    if (!r.ok) alert(await r.text());
    else {
      alert("Imported sample_tickets.json");
      load();
    }
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>Tickets</h2>
        <div style={{ display: "flex", gap: 8 }}>
          <a href="/tickets/new"><button>New Ticket</button></a>
          {me?.role === "admin" && <button onClick={importTickets}>Import Tickets</button>}
          <button
            onClick={() => {
              if (typeof window !== "undefined") {
                localStorage.clear();
                window.location.href = "/login";
              }
            }}
          >
            Logout
          </button>
        </div>
      </div>

      {err && <p style={{ color: "crimson" }}>{err}</p>}

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th align="left">#</th>
            <th align="left">Org</th>
            <th>Status</th>
            <th>Created</th>
            <th>Expires</th>
            <th>Location</th>
            <th>Notes</th>
            <th>Renewals</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((t) => {
            const now = Date.now();
            const exp = new Date(t.expiresAt).getTime();
            const expiringSoon = exp > now && exp - now <= 48 * 60 * 60 * 1000 && t.status === "Open";

            return (
              <tr key={t._id} style={{ borderTop: "1px solid #eee" }}>
                <td><a href={`/tickets/${t._id}`}>{t.ticketNumber}</a></td>
                <td>{t.organization}</td>
                <td>{t.status}</td>
                <td>{new Date(t.createdAt).toLocaleString()}</td>
                <td>
                  {new Date(t.expiresAt).toLocaleString()}
                  {expiringSoon && (
                    <span
                      style={{
                        marginLeft: 6,
                        padding: "2px 6px",
                        border: "1px solid #888",
                        borderRadius: 6,
                        fontSize: 12,
                      }}
                    >
                      expiring &lt;48h
                    </span>
                  )}
                </td>
                <td>{t.location}</td>
                <td>{t.notes}</td>
                <td>{t.renewals?.length ?? 0}</td>
                <td style={{ display: "flex", gap: 6 }}>
                  <button onClick={() => renew(t._id)} disabled={t.status === "Expired" || t.status === "Closed"}>
                    Renew
                  </button>
                  <button onClick={() => closeTicket(t._id)} disabled={t.status !== "Open"}>
                    Close
                  </button>
                </td>
              </tr>
            );
          })}
          {tickets.length === 0 && (
            <tr>
              <td colSpan={9} style={{ padding: 12, color: "#666" }}>
                No tickets
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
