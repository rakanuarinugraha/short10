"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LandingPage() {
  const router = useRouter();

  // Kalau sudah login, langsung ke dashboard
  useEffect(() => {
    if (localStorage.getItem("token")) {
      router.push("/dashboard");
    }
  }, [router]);

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        position: "relative",
        zIndex: 1,
      }}
    >
      {/* Background glow */}
      <div
        style={{
          position: "fixed",
          top: "20%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "600px",
          height: "400px",
          background:
            "radial-gradient(ellipse, rgba(108,99,255,0.12) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />

      {/* Logo */}
      <div className="animate-fade-up" style={{ textAlign: "center", marginBottom: "64px" }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "10px",
            marginBottom: "32px",
          }}
        >
          <div
            style={{
              width: "40px",
              height: "40px",
              background: "var(--accent)",
              borderRadius: "10px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "20px",
              fontWeight: "800",
              fontFamily: "Syne, sans-serif",
            }}
          >
            S
          </div>
          <span
            style={{
              fontFamily: "Syne, sans-serif",
              fontSize: "22px",
              fontWeight: "700",
              color: "var(--text)",
            }}
          >
            short10
          </span>
        </div>

        <h1
          style={{
            fontFamily: "Syne, sans-serif",
            fontSize: "clamp(40px, 7vw, 72px)",
            fontWeight: "800",
            lineHeight: "1.05",
            color: "var(--text)",
            marginBottom: "20px",
          }}
        >
          Link panjang?
          <br />
          <span style={{ color: "var(--accent2)" }}>Persingkat.</span>
        </h1>

        <p
          className="delay-100 animate-fade-up"
          style={{
            fontSize: "17px",
            color: "var(--text2)",
            maxWidth: "420px",
            lineHeight: "1.7",
            margin: "0 auto",
          }}
        >
          Buat link pendek yang mudah dibagikan, lengkap dengan QR Code.
          Gratis, cepat, tanpa ribet.
        </p>
      </div>

      {/* CTA Buttons */}
      <div
        className="delay-200 animate-fade-up"
        style={{ display: "flex", gap: "12px", flexWrap: "wrap", justifyContent: "center" }}
      >
        <Link href="/register">
          <button
            style={{
              background: "var(--accent)",
              color: "#fff",
              fontFamily: "Syne, sans-serif",
              fontWeight: "600",
              fontSize: "15px",
              padding: "14px 32px",
              borderRadius: "12px",
              border: "none",
              cursor: "pointer",
              transition: "opacity 0.2s, transform 0.15s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.85")}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
          >
            Mulai Gratis →
          </button>
        </Link>

        <Link href="/login">
          <button
            style={{
              background: "transparent",
              color: "var(--text)",
              fontFamily: "Syne, sans-serif",
              fontWeight: "600",
              fontSize: "15px",
              padding: "14px 32px",
              borderRadius: "12px",
              border: "1px solid var(--border2)",
              cursor: "pointer",
              transition: "border-color 0.2s",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.borderColor = "var(--accent)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.borderColor = "var(--border2)")
            }
          >
            Login
          </button>
        </Link>
      </div>

      {/* Feature pills */}
      <div
        className="delay-300 animate-fade-up"
        style={{
          display: "flex",
          gap: "10px",
          marginTop: "48px",
          flexWrap: "wrap",
          justifyContent: "center",
        }}
      >
        {["⚡ Redirect < 100ms", "📱 QR Code otomatis", "📊 Hit counter"].map(
          (f) => (
            <span
              key={f}
              style={{
                background: "var(--bg3)",
                border: "1px solid var(--border)",
                borderRadius: "99px",
                padding: "6px 16px",
                fontSize: "13px",
                color: "var(--text2)",
              }}
            >
              {f}
            </span>
          )
        )}
      </div>
    </main>
  );
}