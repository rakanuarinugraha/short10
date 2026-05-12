"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { login } from "@/lib/api";
import { Suspense } from "react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Kalau baru dari register, tampilkan pesan sukses
    if (searchParams.get("registered")) {
      setSuccess("Akun berhasil dibuat! Silakan login.");
    }
    // Kalau sudah ada token, redirect ke dashboard
    if (localStorage.getItem("token")) {
      router.push("/dashboard");
    }
  }, [searchParams, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await login(form.email, form.password);
    setLoading(false);

    if (res.success) {
      // Simpan token dan data user ke localStorage
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      router.push("/dashboard");
    } else {
      setError(res.message || "Login gagal");
    }
  }

  return (
    <main style={styles.main}>
      <div style={styles.glow} />

      <div className="animate-scale-in" style={styles.card}>
        <div style={{ marginBottom: "32px" }}>
          <Link href="/" style={styles.back}>← Kembali</Link>
          <h1 style={styles.title}>Selamat Datang</h1>
          <p style={styles.subtitle}>Masuk ke akun kamu untuk lanjutkan</p>
        </div>

        {success && <div style={styles.successBox}>{success}</div>}
        {error && <div style={styles.errorBox}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div>
            <label style={styles.label}>Email</label>
            <input
              className="input-base"
              type="email"
              placeholder="john@email.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div>
            <label style={styles.label}>Password</label>
            <input
              className="input-base"
              type="password"
              placeholder="Password kamu"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>

          <button className="btn-primary" type="submit" disabled={loading} style={{ marginTop: "8px" }}>
            {loading ? "Memproses..." : "Login →"}
          </button>
        </form>

        <p style={styles.footer}>
          Belum punya akun?{" "}
          <Link href="/register" style={styles.link}>Daftar gratis</Link>
        </p>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}

const styles: Record<string, React.CSSProperties> = {
  main: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "24px",
    position: "relative",
    zIndex: 1,
  },
  glow: {
    position: "fixed",
    top: "10%",
    left: "50%",
    transform: "translateX(-50%)",
    width: "500px",
    height: "300px",
    background: "radial-gradient(ellipse, rgba(108,99,255,0.1) 0%, transparent 70%)",
    pointerEvents: "none",
  },
  card: {
    background: "var(--bg2)",
    border: "1px solid var(--border)",
    borderRadius: "20px",
    padding: "40px",
    width: "100%",
    maxWidth: "440px",
  },
  back: {
    color: "var(--text3)",
    fontSize: "13px",
    textDecoration: "none",
    display: "block",
    marginBottom: "20px",
  },
  title: {
    fontFamily: "Syne, sans-serif",
    fontSize: "28px",
    fontWeight: "700",
    color: "var(--text)",
    marginBottom: "6px",
  },
  subtitle: { color: "var(--text2)", fontSize: "14px" },
  label: {
    display: "block",
    fontSize: "13px",
    fontWeight: "500",
    color: "var(--text2)",
    marginBottom: "8px",
  },
  successBox: {
    background: "rgba(52,211,153,0.1)",
    border: "1px solid rgba(52,211,153,0.3)",
    borderRadius: "10px",
    padding: "12px 16px",
    fontSize: "14px",
    color: "var(--success)",
    marginBottom: "16px",
  },
  errorBox: {
    background: "rgba(248,113,113,0.1)",
    border: "1px solid rgba(248,113,113,0.3)",
    borderRadius: "10px",
    padding: "12px 16px",
    fontSize: "14px",
    color: "var(--danger)",
    marginBottom: "16px",
  },
  footer: {
    textAlign: "center",
    marginTop: "24px",
    fontSize: "14px",
    color: "var(--text2)",
  },
  link: { color: "var(--accent2)", textDecoration: "none", fontWeight: "500" },
};