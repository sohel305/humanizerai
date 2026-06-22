"use client";
import { useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      window.location.href = "/humanizer.html";
    }
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#0B0F1A", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <div style={{ backgroundColor: "#11162A", border: "0.5px solid #2C2C2A", borderRadius: "10px", padding: "40px", width: "100%", maxWidth: "400px" }}>
        <h1 style={{ color: "#fff", fontSize: "24px", marginBottom: "8px", textAlign: "center" }}>Welcome Back</h1>
        <p style={{ color: "#888780", fontSize: "14px", marginBottom: "24px", textAlign: "center" }}>Log in to access your DEF BOT account</p>
        
        {error && <div style={{ backgroundColor: "rgba(226, 75, 74, 0.1)", border: "1px solid #E24B4A", color: "#E24B4A", padding: "12px", borderRadius: "8px", fontSize: "13px", marginBottom: "20px" }}>{error}</div>}
        
        <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div>
            <label style={{ display: "block", color: "#888780", fontSize: "12px", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.5px" }}>Email</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ width: "100%", backgroundColor: "#0B0F1A", border: "1px solid #2C2C2A", borderRadius: "8px", padding: "12px", color: "#fff", fontSize: "14px", outline: "none", boxSizing: "border-box" }}
            />
          </div>
          <div>
            <label style={{ display: "block", color: "#888780", fontSize: "12px", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.5px" }}>Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ width: "100%", backgroundColor: "#0B0F1A", border: "1px solid #2C2C2A", borderRadius: "8px", padding: "12px", color: "#fff", fontSize: "14px", outline: "none", boxSizing: "border-box" }}
            />
          </div>
          <button 
            type="submit" 
            disabled={loading}
            style={{ width: "100%", backgroundColor: "#378ADD", color: "#042C53", border: "none", borderRadius: "8px", padding: "12px", fontSize: "14px", fontWeight: "600", cursor: loading ? "not-allowed" : "pointer", marginTop: "8px", opacity: loading ? 0.7 : 1 }}
          >
            {loading ? "Logging in..." : "Log In"}
          </button>
        </form>
        
        <div style={{ marginTop: "24px", textAlign: "center" }}>
          <a href="/register" style={{ color: "#85B7EB", fontSize: "13px", textDecoration: "none" }}>Don't have an account? Register</a>
        </div>
      </div>
    </div>
  );
}
