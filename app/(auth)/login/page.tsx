"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("athlete@hybrid.dev");
  const [password, setPassword] = useState("password123");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const callbackUrl = searchParams.get("callbackUrl") ?? "/";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      setError("Invalid email or password");
      return;
    }

    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <div className="bg-gray-900/80 rounded-2xl border border-gray-800/60 p-6">
      <h2 className="text-lg font-semibold text-white mb-1">Sign in</h2>
      <p className="text-sm text-gray-500 mb-6">Continue to your training dashboard</p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
        />
        <Input
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />

        {error && (
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <Button type="submit" loading={loading} size="lg" className="w-full mt-1">
          Sign in
        </Button>
      </form>

      <p className="text-sm text-gray-500 text-center mt-4">
        No account?{" "}
        <Link href="/register" className="text-orange-400 hover:text-orange-300 font-medium">
          Create one
        </Link>
      </p>

      {/* Demo hint */}
      <div className="mt-4 p-3 rounded-lg bg-gray-800/50 border border-gray-700/50">
        <p className="text-xs text-gray-500 text-center">
          Demo: <span className="text-gray-400">athlete@hybrid.dev</span> / <span className="text-gray-400">password123</span>
        </p>
      </div>
    </div>
  );
}
