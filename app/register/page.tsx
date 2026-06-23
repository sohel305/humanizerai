"use client";
import { useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://xdrnhkgklnyrtxwklzse.supabase.co",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable__1rJa5Z9FVmelFIJzLuhlQ_DfKjBfTb"
);

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    
    setLoading(true);
    setError("");
    const { error } = await supabase.auth.signUp({
      email, password
    });
    
    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      window.location.href = "/login";
    }
  };

  return (
    <div style={{
      minHeight: "100vh", background: "#0B0F1A",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "Inter, sans-serif"
    }}>
      <div style={{
        background: "#11162A", border: "0.5px solid #2C2C2A",
        borderRadius: "12px", padding: "40px", width: "100%", maxWidth: "400px"
      }}>
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div style={{ color: "#CECBF6", fontSize: "24px", fontWeight: "600" }}>
            DEF BOT
          </div>
          <div style={{ color: "#888780", fontSize: "14px", marginTop: "8px" }}>
            Create an account
          </div>
        </div>
        
        {error && (
          <div style={{
            background: "#2D1515", border: "0.5px solid #E24B4A",
            borderRadius: "8px", padding: "12px", color: "#E24B4A",
            fontSize: "13px", marginBottom: "16px"
          }}>
            {error}
          </div>
        )}

        <div style={{ marginBottom: "16px" }}>
          <label style={{ color: "#888780", fontSize: "12px", display: "block", marginBottom: "6px" }}>
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="your@email.com"
            style={{
              width: "100%", padding: "10px 12px", background: "#1D2440",
              border: "0.5px solid #2C2C2A", borderRadius: "8px",
              color: "#F1EFE8", fontSize: "14px", outline: "none", boxSizing: "border-box"
            }}
          />
        </div>

        <div style={{ marginBottom: "16px" }}>
          <label style={{ color: "#888780", fontSize: "12px", display: "block", marginBottom: "6px" }}>
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="••••••••"
            style={{
              width: "100%", padding: "10px 12px", background: "#1D2440",
              border: "0.5px solid #2C2C2A", borderRadius: "8px",
              color: "#F1EFE8", fontSize: "14px", outline: "none", boxSizing: "border-box"
            }}
          />
        </div>
        
        <div style={{ marginBottom: "24px" }}>
          <label style={{ color: "#888780", fontSize: "12px", display: "block", marginBottom: "6px" }}>
            Confirm Password
          </label>
          <input
            type="password"
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            placeholder="••••••••"
            onKeyDown={e => e.key === "Enter" && handleRegister()}
            style={{
              width: "100%", padding: "10px 12px", background: "#1D2440",
              border: "0.5px solid #2C2C2A", borderRadius: "8px",
              color: "#F1EFE8", fontSize: "14px", outline: "none", boxSizing: "border-box"
            }}
          />
        </div>

        <button
          onClick={handleRegister}
          disabled={loading}
          style={{
            width: "100%", padding: "12px", background: loading ? "#1D2440" : "#378ADD",
            color: loading ? "#888780" : "#042C53", border: "none",
            borderRadius: "8px", fontSize: "14px", fontWeight: "500", cursor: loading ? "not-allowed" : "pointer"
          }}
        >
          {loading ? "Registering..." : "Register"}
        </button>

        <div style={{ textAlign: "center", marginTop: "20px", fontSize: "13px", color: "#888780" }}>
          Already have an account?{" "}
          <a href="/login" style={{ color: "#85B7EB", textDecoration: "none" }}>Sign In</a>
        </div>
      </div>
    </div>
  );
}
