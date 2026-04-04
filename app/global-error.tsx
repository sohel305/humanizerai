"use client";
import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html>
      <body style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        fontFamily: "sans-serif",
        backgroundColor: "#f8fafc",
        color: "#0f172a",
        gap: "16px",
      }}>
        <h2 style={{ fontSize: "24px", fontWeight: "600" }}>
          Something went wrong
        </h2>
        <p style={{ color: "#64748b", fontSize: "14px" }}>
          Our team has been notified. Please try again.
        </p>
        <button
          onClick={reset}
          style={{
            padding: "10px 24px",
            backgroundColor: "#2563EB",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "14px",
          }}
        >
          Try Again
        </button>
      </body>
    </html>
  );
}
