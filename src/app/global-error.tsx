"use client";

// Replaces the root layout when it fails, so it brings its own document and inline styles.
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en-IN">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
          background: "#faf6ee",
          color: "#1b2340",
          padding: 16,
        }}
      >
        <title>Something went wrong</title>
        <div style={{ maxWidth: 360, textAlign: "center" }}>
          <h1 style={{ fontSize: 22, margin: "0 0 8px" }}>Something went wrong</h1>
          <p style={{ margin: "0 0 20px", color: "#475569", fontSize: 15 }}>
            Please try again. If it keeps happening, wait a minute and reload the page.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            style={{
              background: "#1b2340",
              color: "#fff",
              border: 0,
              borderRadius: 8,
              padding: "12px 20px",
              fontSize: 15,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
