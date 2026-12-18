"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { BrandLogo } from "@/components/BrandLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const configured = isSupabaseConfigured();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const supabase = createClient();
    if (!supabase) {
      setError("Supabase environment variables are not configured yet.");
      setLoading(false);
      return;
    }

    const { error: authErr } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authErr) {
      setError(authErr.message);
      setLoading(false);
      return;
    }

    router.push("/admin");
    router.refresh();
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-14 bg-[#F2DDC3]/35">
      <div className="w-full max-w-md border border-[#A67C32]/40 bg-[#FFF8EF] p-8 space-y-6 shadow-md">
        <div className="flex flex-col items-center text-center space-y-3">
          <BrandLogo variant="emblem" className="w-36" />
          <h1 className="font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-[#650D16]">
            Vyshakh Admin Portal
          </h1>
          <p className="text-xs text-[#291811]/75">
            Protected showroom management for authorised Vyshakh Jewellers administrators.
          </p>
        </div>

        {!configured && (
          <div className="border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
            Configure <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in{" "}
            <code className="font-mono">.env.local</code> to enable admin authentication.
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-[#291811]/80 mb-1">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-[#291811]/80 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2.5 text-sm"
            />
          </div>

          {error && (
            <div className="border border-red-200 bg-red-50 p-3 text-xs text-red-900">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !configured}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#650D16] py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#FFF8EF] hover:bg-[#38090D] disabled:opacity-50"
          >
            <Lock className="h-4 w-4 text-[#D4AF37]" />
            <span>{loading ? "Signing In..." : "Sign In"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
