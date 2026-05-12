"use client";
import { useEffect, useState } from "react";

interface URLData {
  id: number;
  title: string;
  original_url: string;
  short_url: string;
  qr_code: string;
  click_count: number;
  created_at: string;
}

interface Props {
  url: URLData | null;
  onClose: () => void;
}

export default function URLDetailModal({ url, onClose }: Props) {
  const [copied, setCopied] = useState(false);

  // Tutup modal saat tekan Escape
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Mencegah scroll background saat modal terbuka
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  if (!url) return null;

  function copyToClipboard() {
    navigator.clipboard.writeText(url!.short_url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const formattedDate = new Date(url.created_at).toLocaleDateString("id-ID", {
    day: "numeric", month: "long", year: "numeric",
  });

  return (
    // Overlay gelap
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.7)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        zIndex: 100,
      }}
    >
      {/* Modal box — stopPropagation agar klik dalam modal tidak menutup */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-scale-in"
        style={{
          background: "var(--bg2)",
          border: "1px solid var(--border)",
          borderRadius: "20px",
          padding: "32px",
          width: "100%",
          maxWidth: "480px",
          maxHeight: "90vh",
          overflowY: "auto",
          position: "relative",
        }}
      >
        {/* Tombol tutup */}
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: "16px",
            right: "16px",
            background: "var(--bg3)",
            border: "1px solid var(--border)",
            borderRadius: "8px",
            width: "32px",
            height: "32px",
            color: "var(--text2)",
            cursor: "pointer",
            fontSize: "16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          ✕
        </button>

        {/* Title */}
        <h2 style={{
          fontFamily: "Syne, sans-serif",
          fontSize: "20px",
          fontWeight: "700",
          color: "var(--text)",
          marginBottom: "24px",
          paddingRight: "40px",
        }}>
          {url.title}
        </h2>

        {/* QR Code */}
        {url.qr_code && (
          <div style={{ textAlign: "center", marginBottom: "24px" }}>
            <div style={{
              display: "inline-block",
              background: "#fff",
              padding: "16px",
              borderRadius: "16px",
            }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url.qr_code}
                alt="QR Code"
                style={{ width: "180px", height: "180px", display: "block" }}
              />
            </div>
            <p style={{ fontSize: "12px", color: "var(--text3)", marginTop: "8px" }}>
              Scan QR Code untuk akses link
            </p>
          </div>
        )}

        {/* Info rows */}
        <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "20px" }}>
          <InfoRow label="Link Pendek">
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <a
                href={url.short_url}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "var(--accent2)", fontSize: "14px", wordBreak: "break-all" }}
              >
                {url.short_url}
              </a>
              <button
                onClick={copyToClipboard}
                style={{
                  background: copied ? "rgba(52,211,153,0.15)" : "var(--bg3)",
                  border: `1px solid ${copied ? "rgba(52,211,153,0.4)" : "var(--border)"}`,
                  borderRadius: "6px",
                  padding: "4px 10px",
                  fontSize: "12px",
                  color: copied ? "var(--success)" : "var(--text2)",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  transition: "all 0.2s",
                  flexShrink: 0,
                }}
              >
                {copied ? "✓ Copied!" : "Copy"}
              </button>
            </div>
          </InfoRow>

          <InfoRow label="URL Asli">
            <a
              href={url.original_url}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: "var(--text2)",
                fontSize: "13px",
                wordBreak: "break-all",
                textDecoration: "none",
              }}
            >
              {url.original_url}
            </a>
          </InfoRow>

          <InfoRow label="Diklik">
            <span style={{ color: "var(--text)", fontSize: "14px", fontWeight: "600" }}>
              {url.click_count} kali
            </span>
          </InfoRow>

          <InfoRow label="Dibuat">
            <span style={{ color: "var(--text2)", fontSize: "14px" }}>{formattedDate}</span>
          </InfoRow>
        </div>

        {/* Download QR */}
        {url.qr_code && (
          <a
            href={url.qr_code}
            download={`qr-${url.title}.png`}
            style={{
              display: "block",
              textAlign: "center",
              background: "var(--bg3)",
              border: "1px solid var(--border)",
              borderRadius: "10px",
              padding: "11px",
              fontSize: "14px",
              color: "var(--text2)",
              textDecoration: "none",
              transition: "border-color 0.2s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.borderColor = "var(--accent)")}
            onMouseLeave={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
          >
            ↓ Download QR Code
          </a>
        )}
      </div>
    </div>
  );
}

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{
      background: "var(--bg3)",
      border: "1px solid var(--border)",
      borderRadius: "10px",
      padding: "12px 14px",
    }}>
      <p style={{ fontSize: "11px", color: "var(--text3)", marginBottom: "4px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
        {label}
      </p>
      {children}
    </div>
  );
}