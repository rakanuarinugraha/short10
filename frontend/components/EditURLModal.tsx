"use client";
import { useState, useEffect } from "react";
import { editURL } from "@/lib/api";

interface URLData {
  id: number;
  title: string;
  original_url: string;
  short_code: string;
}

interface Props {
  url: URLData | null;
  onClose: () => void;
  onSaved: (updated: { id: number; title: string; short_code: string; short_url: string; qr_code: string }) => void;
}

export default function EditURLModal({ url, onClose, onSaved }: Props) {
  const [title, setTitle] = useState("");
  const [alias, setAlias] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (url) {
      setTitle(url.title);
      setAlias(url.short_code);
      setError("");
    }
  }, [url]);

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

  const aliasValid = /^[a-zA-Z0-9]{6,}$/.test(alias);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!url) return;
    if (!aliasValid) {
      setError("Custom alias harus minimal 6 karakter dan hanya boleh huruf & angka");
      return;
    }
    setError("");
    setLoading(true);
    const res = await editURL(url.id, title, alias);
    setLoading(false);
    if (res.success) {
      onSaved({
        id: res.data.id,
        title: res.data.title,
        short_code: res.data.short_code,
        short_url: res.data.short_url,
        qr_code: res.data.qr_code,
      });
      onClose();
    } else {
      setError(res.message || "Gagal menyimpan perubahan");
    }
  }

  if (!url) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0,
        background: "rgba(0,0,0,0.7)",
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
          border: "1px solid var(--border)",
          borderRadius: "20px",
          padding: "32px",
          width: "100%",
          maxWidth: "460px",
          position: "relative",
        }}
      >
        {/* Close */}
        <button
          onClick={onClose}
          style={{
            position: "absolute", top: "16px", right: "16px",
            background: "var(--bg3)", border: "1px solid var(--border)",
            borderRadius: "8px", width: "32px", height: "32px",
            color: "var(--text2)", cursor: "pointer", fontSize: "16px",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}
        >✕</button>

        <h2 style={{ fontFamily: "Syne, sans-serif", fontSize: "20px", fontWeight: "700", marginBottom: "6px" }}>
          Edit Link
        </h2>
        <p style={{ fontSize: "13px", color: "var(--text3)", marginBottom: "24px" }}>
          Perubahan alias akan generate ulang QR Code
        </p>

        {/* Original URL (readonly info) */}
        <div style={{
          background: "var(--bg3)", border: "1px solid var(--border)",
          borderRadius: "10px", padding: "12px 14px", marginBottom: "20px",
        }}>
          <p style={{ fontSize: "11px", color: "var(--text3)", marginBottom: "4px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            URL Asli (tidak dapat diubah)
          </p>
          <p style={{ fontSize: "13px", color: "var(--text2)", wordBreak: "break-all" }}>
            {url.original_url}
          </p>
        </div>

        {error && (
          <div style={{
            background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.3)",
            borderRadius: "10px", padding: "12px 16px", fontSize: "14px",
            color: "var(--danger)", marginBottom: "16px",
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div>
            <label style={labelStyle}>Judul</label>
            <input
              className="input-base"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="Nama link kamu"
            />
          </div>

          <div>
            <label style={labelStyle}>Custom Alias</label>
            <div style={{ position: "relative" }}>
              <input
                className="input-base"
                type="text"
                value={alias}
                onChange={(e) => setAlias(e.target.value)}
                required
                placeholder="min. 6 karakter alphanumeric"
                style={{
                  borderColor: alias.length > 0
                    ? aliasValid ? "rgba(52,211,153,0.5)" : "rgba(248,113,113,0.5)"
                    : undefined,
                }}
              />
              {alias.length > 0 && (
                <span style={{
                  position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)",
                  fontSize: "14px",
                }}>
                  {aliasValid ? "✓" : "✗"}
                </span>
              )}
            </div>
            <p style={{ fontSize: "12px", color: "var(--text3)", marginTop: "6px" }}>
              Hanya huruf (a-z, A-Z) dan angka (0-9), minimal 6 karakter
            </p>
          </div>

          <div style={{ display: "flex", gap: "10px", marginTop: "4px" }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                flex: 1, background: "var(--bg3)", border: "1px solid var(--border)",
                borderRadius: "10px", padding: "12px", fontSize: "14px",
                color: "var(--text2)", cursor: "pointer", fontFamily: "Syne, sans-serif", fontWeight: "600",
              }}
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading || !aliasValid}
              className="btn-primary"
              style={{ flex: 1 }}
            >
              {loading ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  display: "block", fontSize: "13px", fontWeight: "500",
  color: "var(--text2)", marginBottom: "8px",
};