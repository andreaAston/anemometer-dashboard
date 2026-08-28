"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Wind } from "lucide-react";
import { supabase, supabaseReady } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    await supabaseReady;
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (signInError) {
      setError(signInError.message);
      return;
    }

    router.push("/");
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ background: "var(--color-bg)", color: "var(--color-ink)" }}
    >
      <div
        className="w-full max-w-md rounded-3xl border px-8 py-10 shadow-lg transform transition duration-300 ease-out hover:-translate-y-2 hover:shadow-2xl"
        style={{
          background: "var(--color-surface)",
          borderColor: "var(--color-border)",
        }}
      >
        <div className="flex flex-col items-center gap-3 mb-8">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-2xl"
            style={{ background: "var(--color-wind)" }}
          >
            <Wind className="h-6 w-6 text-white" strokeWidth={2.25} />
          </div>
          <div className="text-center">
            <p className="text-lg font-semibold" style={{ color: "var(--color-ink)" }}>
              MUBAS Anemometer
            </p>
            <p className="text-sm" style={{ color: "var(--color-ink-muted)" }}>
              Sign in to your dashboard
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <input
              type="email"
              placeholder="your email"
              aria-label="Email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className="mt-2 w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-2"
              style={{
                borderColor: "var(--color-border)",
                background: "var(--color-bg)",
                color: "var(--color-ink)",
              }}
            />
          </div>

          <div>
            <input
              type="password"
              placeholder="enter your password"
              aria-label="Password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              className="mt-2 w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-2"
              style={{
                borderColor: "var(--color-border)",
                background: "var(--color-bg)",
                color: "var(--color-ink)",
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl px-4 py-3 text-sm font-semibold bg-[var(--color-wind)] text-white transition duration-200 hover:bg-white hover:text-[var(--color-wind)] hover:shadow-lg active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        {error && (
          <div
            className="mt-6 rounded-2xl border px-4 py-3 text-sm"
            style={{
              background: "rgba(255, 0, 0, 0.08)",
              borderColor: "var(--color-danger)",
              color: "var(--color-danger)",
            }}
          >
            {error}
          </div>
        )}
      </div>
    </div>
  );
}
