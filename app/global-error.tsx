"use client";

import { useEffect } from "react";

// Replaces the root layout when that itself fails, so it brings its own
// <html> and plain styles and depends on nothing else in the app.
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0, padding: 24, textAlign: "center" }}>
        <title>Something went wrong — INNZOUT Admin</title>
        <div>
          <h1 style={{ fontSize: 18 }}>Something went wrong</h1>
          <p style={{ fontSize: 14 }}>Your saved data is safe. Please try again.</p>
          <button type="button" onClick={() => retry()} style={{ padding: "8px 16px", fontSize: 14 }}>
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
