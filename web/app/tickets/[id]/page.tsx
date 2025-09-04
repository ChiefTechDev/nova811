"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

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

export default function TicketDetail() {
  const { id } = useParams<{ id: string }>();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [headers, setHeaders] = useState<Record<string, string>>({});
  const [err, setErr] = useState<string>("");

  // Load auth header only in the browser
  useEffect(() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token") ?? "";
      setHeaders({
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      });
    }
  }, []);

  // Fetch once headers + id are ready
  useEffect(() => {
    const load = async () => {
      try {
        if (!headers.Authorization || !id) return;
        const r = await fetch(`/api/tickets/${id}`, { headers });
        if (!r.ok) throw new Error(await r.text());
        setTicket(await r.json());
      } catch (e: any) {
        setErr(e.message ?? "Failed to load ticket");
      }
    };
    load();
  }, [headers, id]);

  if (err) return <p style={{ color: "crimson" }}>{err}</p>;
  if (!ticket) return <p>Loading...</p>;

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <h2>Ticket {ticket.ticketNumber}</h2>
      <div><b>Organization:</b> {ticket.organization}</div>
      <div><b>Status:</b> {ticket.status}</div>
      <div><b>Created:</b> {new Date(ticket.createdAt).toLocaleString()}</div>
      <div><b>Expires:</b> {new Date(ticket.expiresAt).toLocaleString()}</div>
      <div><b>Location:</b> {ticket.location}</div>
      <div><b>Notes:</b> {ticket.notes}</div>
      <div><b>Renewals:</b> {ticket.renewals?.length ?? 0}</div>
			<div style={{ display: "flex", gap: 8 }}>
				<a href={`/tickets/${ticket._id}/edit`}><button>Edit</button></a>
        <a href="/tickets"><button>Back</button></a>
      </div>
    </div>
  );
}
