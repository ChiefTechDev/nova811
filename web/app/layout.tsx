export const metadata = { title: "Nova811", description: "Mini Nova811 MVP" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "ui-sans-serif, system-ui", margin: 0 }}>
        <div style={{ maxWidth: 980, margin: "0 auto", padding: 16 }}>
          <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
            <h1 style={{ fontSize: 20, fontWeight: 700 }}>Nova811</h1>
            <nav style={{ display: "flex", gap: 12 }}>
              <a href="/tickets">Tickets</a>
              <a href="/alerts">Alerts</a>
              <a href="/login">Login</a>
            </nav>
          </header>
          <hr />
          <main style={{ paddingTop: 16 }}>{children}</main>
        </div>
      </body>
    </html>
  );
}
