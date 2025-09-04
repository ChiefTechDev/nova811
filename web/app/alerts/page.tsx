"use client";
import { useEffect, useState } from "react";

type Alert = { _id: string; type: "expiring_soon"|"expired"|"renewed"; message?: string; createdAt: string; ticket: any };

export default function AlertsPage() {
  const [items, setItems] = useState<Alert[]>([]);
  const [headers, setHeaders] = useState<{[k:string]:string}>({});

  useEffect(() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token") ?? "";
      setHeaders({ Authorization: `Bearer ${token}`, "Content-Type": "application/json" });
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      if (!headers.Authorization) return;
      const r = await fetch("/api/alerts", { headers });
      if (r.ok) setItems(await r.json());
    };
    load();
  }, [headers]);

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <h2>Alerts</h2>
      <table style={{ width:"100%", borderCollapse:"collapse" }}>
        <thead><tr><th>When</th><th>Type</th><th>Ticket</th><th>Message</th></tr></thead>
        <tbody>
          {items.map(a => (
            <tr key={a._id} style={{ borderTop: "1px solid #eee" }}>
              <td>{new Date(a.createdAt).toLocaleString()}</td>
              <td>{a.type}</td>
              <td>{a.ticket?.ticketNumber ? <a href={`/tickets/${a.ticket._id}`}>{a.ticket.ticketNumber}</a> : '-'}</td>
              <td>{a.message ?? ''}</td>
            </tr>
          ))}
          {items.length === 0 && <tr><td colSpan={4} style={{ padding: 12, color:"#666" }}>No alerts</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
