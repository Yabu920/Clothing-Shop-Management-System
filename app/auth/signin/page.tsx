"use client";

import { useEffect, useState } from "react";
import { getCsrfToken } from "next-auth/react";

export default function SignInPage({
  searchParams,
}: {
  searchParams: { error?: string; callbackUrl?: string };
}) {
  const [csrfToken, setCsrfToken] = useState<string | null>(null);
  const callbackUrl = searchParams?.callbackUrl ?? "/";

  useEffect(() => {
    (async () => {
      const token = await getCsrfToken(); // <-- this runs in the browser AND sets the cookie
      setCsrfToken(token ?? null);
    })();
  }, []);

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-semibold">Sign in</h1>

        {searchParams?.error && (
          <p className="text-red-600">Login failed: {searchParams.error}</p>
        )}

        <form
          action="/api/auth/callback/credentials"
          method="post"
          className="space-y-3"
        >
          <input name="csrfToken" type="hidden" value={csrfToken ?? ""} />
          <input name="callbackUrl" type="hidden" value={callbackUrl} />

          <input
            name="email"
            type="email"
            placeholder="Email"
            className="w-full border rounded-md p-2"
            required
          />
          <input
            name="password"
            type="password"
            placeholder="Password"
            className="w-full border rounded-md p-2"
            required
          />
          <button
            type="submit"
            className="w-full border rounded-md p-2"
            disabled={!csrfToken}
          >
            {csrfToken ? "Sign in" : "Loading..."}
          </button>
        </form>
      </div>
    </main>
  );
}
