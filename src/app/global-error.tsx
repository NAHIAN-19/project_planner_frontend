"use client";

/** Last resort when the root layout itself fails: no providers or styles can be relied on. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100svh",
          display: "grid",
          placeItems: "center",
          fontFamily: "system-ui, -apple-system, sans-serif",
          background: "#fafafa",
          color: "#18181b",
          padding: 16,
        }}
      >
        <div role="alert" style={{ maxWidth: 360, textAlign: "center" }}>
          <h1 style={{ fontSize: 18, fontWeight: 600, margin: "0 0 8px" }}>Project Planner couldn&apos;t load</h1>
          <p style={{ fontSize: 14, color: "#71717a", margin: "0 0 16px" }}>
            Try again in a moment.{error.digest ? ` Code ${error.digest}.` : ""}
          </p>
          <button
            onClick={reset}
            style={{ font: "inherit", fontSize: 14, padding: "8px 16px", borderRadius: 8, border: 0, background: "#18181b", color: "#fff", cursor: "pointer" }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
