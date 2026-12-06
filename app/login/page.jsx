"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../lib/supabaseClient";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setError("Email atau kata sandi salah.");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-warmwhite px-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl2 shadow-soft p-8 w-full max-w-sm"
      >
        <h1 className="text-2xl font-semibold text-navy mb-1">MANDALA</h1>
        <p className="text-blue text-sm mb-6">Masuk sebagai Wali Asrama</p>

        {error && (
          <div className="bg-red-50 text-red-600 text-sm rounded-lg px-3 py-2 mb-4">
            {error}
          </div>
        )}

        <label className="block text-sm text-navy mb-1">Email</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border border-blue/30 rounded-lg px-3 py-2 mb-4 outline-none focus:border-navy"
        />

        <label className="block text-sm text-navy mb-1">Kata Sandi</label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border border-blue/30 rounded-lg px-3 py-2 mb-6 outline-none focus:border-navy"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-navy text-white rounded-lg py-2 font-medium hover:bg-navy/90 transition disabled:opacity-60"
        >
          {loading ? "Memproses..." : "Masuk"}
        </button>

        <p className="text-xs text-blue/80 mt-4 text-center">
          Tidak ada pendaftaran mandiri. Hubungi admin sistem untuk akun baru.
        </p>
      </form>
    </div>
  );
}
