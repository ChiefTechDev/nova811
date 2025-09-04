"use client";
import { useState } from "react";

export default function LoginPage() {
  const [email, setEmail] = useState("admin@nova811.test"); // convenience
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const r = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      if (!r.ok) throw new Error(await r.text());
      const data = await r.json();
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      window.location.href = "/tickets";
    } catch (err: any) {
      setError(err.message ?? "Login failed");
    }
  }

  return (
    <form onSubmit={onSubmit} style={{ display: "grid", gap: 12, maxWidth: 420 }}>
      <h2>Login</h2>
      <label>
        Email
        <input value={email} onChange={(e) => setEmail(e.target.value)} style={{ width: "100%" }} />
      </label>
      <label>
        Password
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: "100%" }} />
      </label>
      {error && <p style={{ color: "crimson" }}>{error}</p>}
      <button type="submit">Sign in</button>
      <p style={{ fontSize: 12, color: "#666" }}>
        Try admin: <code>admin@nova811.test / admin123</code> or contractor: <code>contractor@nova811.test / contractor123</code>
      </p>
    </form>
  );
}
