import Link from "next/link";

export default function NotFound() {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          backgroundColor: "#faf5eb",
          color: "#2a2a2a",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
        }}
      >
        <div style={{ textAlign: "center", padding: "2rem" }}>
          <h1
            style={{
              fontSize: "4rem",
              fontWeight: 700,
              color: "#b22234",
              marginBottom: "0.5rem",
            }}
          >
            404
          </h1>
          <p
            style={{
              fontSize: "1.25rem",
              color: "#666",
              marginBottom: "2rem",
            }}
          >
            Page not found
          </p>
          <Link
            href="/"
            style={{
              display: "inline-block",
              padding: "0.75rem 2rem",
              backgroundColor: "#b22234",
              color: "#fff",
              textDecoration: "none",
              borderRadius: "4px",
              fontWeight: 600,
            }}
          >
            Return Home
          </Link>
        </div>
      </body>
    </html>
  );
}
