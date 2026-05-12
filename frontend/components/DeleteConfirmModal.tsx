"use client";
import { useEffect, useState } from "react";
import { deleteURL } from "@/lib/api";

interface Props {
  urlId: number | null;
  urlTitle: string;
  onClose: () => void;
  onDeleted: (id: number) => void;
}

export default function DeleteConfirmModal({ urlId, urlTitle, onClose, onDeleted }: Props) {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  if (urlId === null) return null;

  async function handleDelete() {
    if (urlId === null) return;
    setLoading(true);
    const res = await deleteURL(urlId);
    setLoading(false);
    if (res.success) {
      onDeleted(urlId);
      onClose();
    }
  }

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0,
        background: "rgba(0,0,0,0.75)",
        backdropFilter: "blur(4px)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "24px", zIndex: 100,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-scale-in"
        style={{
          background: "var(--bg2)",
          border: "1px solid rgba(248,113,113,0.3)",
          borderRadius: "20px",
          padding: "32px",
          width: "100%",
          maxWidth: "400px",
          textAlign: "center",
        }}
      >
        {/* Icon */}
        <div style={{
          width: "52px", height: "52px",
          background: "rgba(248,113,113,0.1)",
          border: "1px solid rgba(248,113,113,0.3)",
          borderRadius: "14px",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "22px", margin: "0 auto 20px",
        }}>
          🗑️
        </div>

        <h2 style={{
          fontFamily: "Syne, sans-serif", fontSize: "18px",
          fontWeight: "700", marginBottom: "10px",
        }}>
          Hapus Link Ini?
        </h2>

        <p style={{ fontSize: "14px", color: "var(--text2)", marginBottom: "6px" }}>
          Are you sure you want to delete this link?
        </p>
        <p style={{
          fontSize: "13px", color: "var(--text3)",
          background: "var(--bg3)", border: "1px solid var(--border)",
          borderRadius: "8px", padding: "8px 12px",
          marginBottom: "24px", wordBreak: "break-all",
        }}>
          &ldquo;{urlTitle}&rdquo;
        </p>

        <p style={{ fontSize: "12px", color: "var(--danger)", marginBottom: "24px" }}>
          Tindakan ini tidak dapat dibatalkan.
        </p>

        <div style={{ display: "flex", gap: "10px" }}>
          <button
            onClick={onClose}
            style={{
              flex: 1, background: "var(--bg3)",
              border: "1px solid var(--border)",
              borderRadius: "10px", padding: "12px",
              fontSize: "14px", fontFamily: "Syne, sans-serif",
              fontWeight: "600", color: "var(--text)",
              cursor: "pointer",
            }}
          >
            No
          </button>
          <button
            onClick={handleDelete}
            disabled={loading}
            style={{
              flex: 1, background: "rgba(248,113,113,0.15)",
              border: "1px solid rgba(248,113,113,0.4)",
              borderRadius: "10px", padding: "12px",
              fontSize: "14px", fontFamily: "Syne, sans-serif",
              fontWeight: "600", color: "var(--danger)",
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.6 : 1,
            }}
          >
            {loading ? "Menghapus..." : "Yes, Hapus"}
          </button>
        </div>
      </div>
    </div>
  );
}