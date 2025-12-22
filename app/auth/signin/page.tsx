"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";

export default function SignInPage() {
  const router = useRouter();
  const sp = useSearchParams();

  const callbackUrl = sp.get("callbackUrl") ?? "/";
  const error = sp.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setLocalError(null);

    const res = await signIn("credentials", {
      email,
      password,
      callbackUrl,
      redirect: false, // IMPORTANT: so we can see errors
    });
    console.log("SIGNIN RESULT:", res);

    setLoading(false);

    if (!res) {
      setLocalError("No response from server.");
      return;
    }

    if (res.error) {
      setLocalError(res.error); // will show "CredentialsSignin" usually
      return;
    }

    // success
    router.push(res.url ?? callbackUrl);
    router.refresh();
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-semibold">Sign in</h1>

        {(error || localError) && (
          <p className="text-red-600">
            Login failed: {localError ?? error}
          </p>
        )}

        <form onSubmit={onSubmit} className="space-y-3">
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            name="email"
            type="email"
            placeholder="Email"
            className="w-full border rounded-md p-2"
            required
          />
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            name="password"
            type="password"
            placeholder="Password"
            className="w-full border rounded-md p-2"
            required
          />

          <button
            type="submit"
            className="w-full border rounded-md p-2"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </main>
  );
}
