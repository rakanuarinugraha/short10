"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { shortenURL, getMyURLs } from "@/lib/api";
import URLDetailModal from "@/components/URLDetailModal";
import EditURLModal from "@/components/EditURLModal";
import DeleteConfirmModal from "@/components/DeleteConfirmModal";

interface URLItem {
  id: number;
  title: string;
  original_url: string;
  short_url: string;
  short_code: string;
  qr_code: string;
  click_count: number;
  created_at: string;
}

interface User {
  id: number;
  name: string;
  email: string;
}

interface DropdownPos {
  top: number;
  left: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [urls, setUrls] = useState<URLItem[]>([]);
  const [form, setForm] = useState({ title: "", original_url: "", custom_alias: "" });
  const [loading, setLoading] = useState(false);
  const [fetchingUrls, setFetchingUrls] = useState(true);
  const [error, setError] = useState("");

  // Modal states
  const [detailURL, setDetailURL] = useState<URLItem | null>(null);
  const [editURLItem, setEditURLItem] = useState<URLItem | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleteTitle, setDeleteTitle] = useState("");

  // Dropdown — pakai posisi fixed supaya tidak terhalang card lain
  const [openDropdown, setOpenDropdown] = useState<number | null>(null);
  const [dropdownPos, setDropdownPos] = useState<DropdownPos>({ top: 0, left: 0 });
  const dropdownMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");
    if (!token) { router.push("/login"); return; }
    if (userData) setUser(JSON.parse(userData));
    loadURLs();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Tutup dropdown saat klik di luar atau scroll
  useEffect(() => {
    function handleClose(e: MouseEvent) {
      if (dropdownMenuRef.current && !dropdownMenuRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    }
    function handleScroll() { setOpenDropdown(null); }
    document.addEventListener("mousedown", handleClose);
    window.addEventListener("scroll", handleScroll, true);
    return () => {
      document.removeEventListener("mousedown", handleClose);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, []);

  const loadURLs = useCallback(async () => {
    setFetchingUrls(true);
    const res = await getMyURLs();
    setFetchingUrls(false);
    if (res.success) {
      const items = (res.data || []).map((u: URLItem) => ({ ...u, id: Number(u.id) }));
      setUrls(items);
    }
  }, []);

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/");
  }

  const aliasValue = form.custom_alias;
  const aliasValid = aliasValue === "" || /^[a-zA-Z0-9]{6,}$/.test(aliasValue);

  async function handleShorten(e: React.FormEvent) {
    e.preventDefault();
    if (!aliasValid) {
      setError("Custom alias harus minimal 6 karakter dan hanya boleh huruf & angka");
      return;
    }
    setError("");
    setLoading(true);
    const res = await shortenURL(form.title, form.original_url, form.custom_alias || undefined);
    setLoading(false);
    if (res.success) {
      setForm({ title: "", original_url: "", custom_alias: "" });
      const newItem = { ...res.data, id: Number(res.data.id) };
      setUrls((prev) => [newItem, ...prev]);
    } else {
      setError(res.message || "Gagal mempersingkat URL");
    }
  }

  function handleSaved(updated: { id: number; title: string; short_code: string; short_url: string; qr_code: string }) {
    setUrls((prev) =>
      prev.map((u) =>
        u.id === updated.id
          ? { ...u, title: updated.title, short_code: updated.short_code, short_url: updated.short_url, qr_code: updated.qr_code }
          : u
      )
    );
    // Kalau modal detail sedang buka untuk item yang sama, update juga
    setDetailURL((prev) =>
      prev && prev.id === updated.id
        ? { ...prev, title: updated.title, short_code: updated.short_code, short_url: updated.short_url, qr_code: updated.qr_code }
        : prev
    );
    setEditURLItem(null);
  }

  function handleDeleted(id: number) {
    setUrls((prev) => prev.filter((u) => u.id !== id));
  }

  // Saat tombol ⋮ diklik, hitung posisi tombol lalu tampilkan dropdown di sana
  function handleToggleDropdown(e: React.MouseEvent<HTMLButtonElement>, urlId: number) {
    e.stopPropagation();
    if (openDropdown === urlId) {
      setOpenDropdown(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const dropdownHeight = 82; // perkiraan tinggi dropdown (2 item)
    const spaceBelow = window.innerHeight - rect.bottom;
    const showAbove = spaceBelow < dropdownHeight + 10;
    setDropdownPos({
      top: showAbove ? rect.top - dropdownHeight - 6 : rect.bottom + 6,
      left: rect.right - 140,
    });
    setOpenDropdown(urlId);
  }

  // Cari URL yang sedang open dropdown (untuk aksi edit/delete)
  const activeURL = urls.find((u) => u.id === openDropdown) || null;

  return (
    <div style={{ minHeight: "100vh", position: "relative", zIndex: 1 }}>
      <div style={{
        position: "fixed", top: 0, left: "30%",
        width: "500px", height: "300px",
        background: "radial-gradient(ellipse, rgba(108,99,255,0.08) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />

      {/* Navbar */}
      <nav style={{
        borderBottom: "1px solid var(--border)", padding: "0 24px", height: "60px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: "rgba(10,10,15,0.8)", backdropFilter: "blur(12px)",
        position: "sticky", top: 0, zIndex: 50,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{
            width: "30px", height: "30px", background: "var(--accent)",
            borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: "Syne, sans-serif", fontWeight: "800", fontSize: "14px",
          }}>S</div>
          <span style={{ fontFamily: "Syne, sans-serif", fontWeight: "700", fontSize: "16px" }}>short10</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          {user && (
            <span style={{ fontSize: "13px", color: "var(--text2)" }}>
              Halo, <strong style={{ color: "var(--text)" }}>{user.name}</strong>
            </span>
          )}
          <button onClick={handleLogout} style={{
            background: "var(--bg3)", border: "1px solid var(--border)",
            borderRadius: "8px", padding: "6px 14px", fontSize: "13px",
            color: "var(--text2)", cursor: "pointer",
          }}>Logout</button>
        </div>
      </nav>

      {/* Main */}
      <div style={{ maxWidth: "720px", margin: "0 auto", padding: "40px 24px" }}>

        {/* Shorten form */}
        <div className="animate-fade-up card" style={{ padding: "28px", marginBottom: "32px" }}>
          <h2 style={{ fontFamily: "Syne, sans-serif", fontSize: "20px", fontWeight: "700", marginBottom: "20px" }}>
            Persingkat URL Baru
          </h2>

          {error && (
            <div style={{
              background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.3)",
              borderRadius: "10px", padding: "12px 16px", fontSize: "14px",
              color: "var(--danger)", marginBottom: "16px",
            }}>{error}</div>
          )}

          <form onSubmit={handleShorten} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div>
              <label style={labelStyle}>Judul / Nama Link</label>
              <input className="input-base" type="text" placeholder="Contoh: Website Portfolio Saya"
                value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div>
              <label style={labelStyle}>URL Asli</label>
              <input className="input-base" type="url" placeholder="https://contoh.com/link/yang/panjang"
                value={form.original_url} onChange={(e) => setForm({ ...form, original_url: e.target.value })} required />
            </div>
            <div>
              <label style={labelStyle}>
                Custom Alias{" "}
                <span style={{ color: "var(--text3)", fontWeight: "400" }}>(opsional)</span>
              </label>
              <div style={{ position: "relative" }}>
                <input
                  className="input-base"
                  type="text"
                  placeholder="Biarkan kosong untuk auto-generate"
                  value={form.custom_alias}
                  onChange={(e) => setForm({ ...form, custom_alias: e.target.value })}
                  style={{
                    borderColor: aliasValue.length > 0
                      ? aliasValid ? "rgba(52,211,153,0.5)" : "rgba(248,113,113,0.5)"
                      : undefined,
                  }}
                />
                {aliasValue.length > 0 && (
                  <span style={{
                    position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)",
                    fontSize: "14px", color: aliasValid ? "var(--success)" : "var(--danger)",
                  }}>
                    {aliasValid ? "✓" : "✗"}
                  </span>
                )}
              </div>
              <p style={{ fontSize: "12px", color: "var(--text3)", marginTop: "6px" }}>
                Hanya huruf & angka, minimal 6 karakter. Contoh: <code style={{ color: "var(--accent2)" }}>porto25</code>
              </p>
            </div>
            <button className="btn-primary" type="submit" disabled={loading || !aliasValid}>
              {loading ? "Memproses..." : "⚡ Persingkat Sekarang"}
            </button>
          </form>
        </div>

        {/* URL List */}
        <div className="animate-fade-up delay-100">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <h2 style={{ fontFamily: "Syne, sans-serif", fontSize: "18px", fontWeight: "700" }}>Link Saya</h2>
            <span style={{
              background: "var(--bg3)", border: "1px solid var(--border)",
              borderRadius: "99px", padding: "3px 12px", fontSize: "12px", color: "var(--text2)",
            }}>{urls.length} link</span>
          </div>

          {fetchingUrls ? (
            <div style={{ textAlign: "center", padding: "60px", color: "var(--text3)" }}>Memuat...</div>
          ) : urls.length === 0 ? (
            <div style={{
              textAlign: "center", padding: "60px 24px",
              background: "var(--bg2)", border: "1px dashed var(--border)",
              borderRadius: "16px", color: "var(--text3)",
            }}>
              <div style={{ fontSize: "32px", marginBottom: "12px" }}>🔗</div>
              <p style={{ fontSize: "15px" }}>Belum ada link. Buat yang pertama!</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {urls.map((url, i) => (
                <div
                  key={url.id}
                  className="animate-fade-up card"
                  onClick={() => setDetailURL(url)}
                  style={{
                    padding: "16px 20px",
                    display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px",
                    animationDelay: `${i * 0.05}s`, opacity: 0,
                    cursor: "pointer", transition: "border-color 0.2s",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.borderColor = "var(--border2)")}
                  onMouseLeave={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{
                      fontFamily: "Syne, sans-serif", fontWeight: "600", fontSize: "14px",
                      color: "var(--text)", marginBottom: "4px",
                      whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                    }}>{url.title}</p>
                    <p style={{ fontSize: "13px", color: "var(--accent2)", marginBottom: "2px" }}>
                      {url.short_url}
                    </p>
                    <p style={{
                      fontSize: "12px", color: "var(--text3)",
                      whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                    }}>{url.original_url}</p>
                  </div>

                  <div
                    style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span style={{ fontSize: "12px", color: "var(--text3)", whiteSpace: "nowrap" }}>
                      {url.click_count} klik
                    </span>
                    <button
                      onClick={(e) => handleToggleDropdown(e, url.id)}
                      style={{
                        background: openDropdown === url.id ? "var(--bg3)" : "var(--bg3)",
                        border: `1px solid ${openDropdown === url.id ? "var(--accent)" : "var(--border)"}`,
                        borderRadius: "8px", padding: "6px 10px", fontSize: "16px",
                        color: "var(--text2)", cursor: "pointer", lineHeight: 1,
                        transition: "border-color 0.2s",
                      }}
                    >
                      ⋮
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Dropdown menu — dirender di root level dengan posisi fixed */}
      {openDropdown !== null && (
        <div
          ref={dropdownMenuRef}
          className="animate-scale-in"
          style={{
            position: "fixed",
            top: dropdownPos.top,
            left: dropdownPos.left,
            background: "var(--bg2)",
            border: "1px solid var(--border)",
            borderRadius: "12px",
            overflow: "hidden",
            minWidth: "140px",
            zIndex: 9999,
            boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
          }}
        >
          <button
            onClick={() => { setEditURLItem(activeURL); setOpenDropdown(null); }}
            style={dropdownItemStyle}
            onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg3)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            ✏️ &nbsp;Edit
          </button>
          <div style={{ height: "1px", background: "var(--border)" }} />
          <button
            onClick={() => {
              if (activeURL) { setDeleteId(activeURL.id); setDeleteTitle(activeURL.title); }
              setOpenDropdown(null);
            }}
            style={{ ...dropdownItemStyle, color: "var(--danger)" }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(248,113,113,0.08)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            🗑️ &nbsp;Delete
          </button>
        </div>
      )}

      {/* Modals */}
      {detailURL && <URLDetailModal url={detailURL} onClose={() => setDetailURL(null)} />}
      {editURLItem && (
        <EditURLModal
          url={editURLItem}
          onClose={() => setEditURLItem(null)}
          onSaved={handleSaved}
        />
      )}
      {deleteId !== null && (
        <DeleteConfirmModal
          urlId={deleteId}
          urlTitle={deleteTitle}
          onClose={() => setDeleteId(null)}
          onDeleted={handleDeleted}
        />
      )}
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  display: "block", fontSize: "13px", fontWeight: "500",
  color: "var(--text2)", marginBottom: "8px",
};

const dropdownItemStyle: React.CSSProperties = {
  display: "block", width: "100%", padding: "10px 16px",
  textAlign: "left", background: "transparent", border: "none",
  fontSize: "14px", color: "var(--text)", cursor: "pointer",
  transition: "background 0.15s", fontFamily: "DM Sans, sans-serif",
};