"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import {
  useOauth as useGithubOauth,
  useSignInWithGithub,
} from "@convex-dev/auth/methods/github/react";
import {
  useOauth as useGoogleOauth,
  useSignInWithGoogle,
} from "@convex-dev/auth/methods/google/react";
import { useSendEmailMagicLink } from "@convex-dev/auth/methods/email-magic-link/react";

function errorText(cause: unknown): string {
  if (cause instanceof Error) return cause.message;
  return String(cause);
}

function formatOauthError(
  provider: string,
  flowError: ReturnType<typeof useGithubOauth>["flowError"],
): string | null {
  if (flowError == null) return null;
  if (flowError.error === "ACCESS_DENIED") {
    return `${provider} sign-in was cancelled.`;
  }
  if (flowError.error === "EXPIRED") {
    return `The ${provider} sign-in took too long. Please try again.`;
  }
  if (flowError.error === "INVALID_FLOW") {
    return `That ${provider} sign-in was already used. Please try again.`;
  }
  return `${provider} sign-in failed: ${errorText(flowError.cause)}`;
}

export function SignIn() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const { signIn: signInWithGithub } = useSignInWithGithub(api.auth);
  const { signIn: signInWithGoogle } = useSignInWithGoogle(api.auth);
  const { flowError: githubFlowError } = useGithubOauth();
  const { flowError: googleFlowError } = useGoogleOauth();
  const { sendMagicLink, pending } = useSendEmailMagicLink(api.auth);

  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [githubPending, setGithubPending] = useState(false);
  const [googlePending, setGooglePending] = useState(false);

  // Once a sign-in completes (including OAuth return trips), go home.
  useEffect(() => {
    if (isAuthenticated) router.replace("/");
  }, [isAuthenticated, router]);

  const oauthError =
    formatOauthError("GitHub", githubFlowError) ??
    formatOauthError("Google", googleFlowError);

  async function onGithub() {
    setError(null);
    setGithubPending(true);
    const result = await signInWithGithub({
      redirectTo: `${window.location.origin}/signin`,
    });
    if (result.status === "error") {
      setGithubPending(false);
      setError(
        `Could not start GitHub sign-in: ${errorText(
          "cause" in result.userError ? result.userError.cause : result.userError,
        )}`,
      );
    }
  }

  async function onGoogle() {
    setError(null);
    setGooglePending(true);
    const result = await signInWithGoogle({
      redirectTo: `${window.location.origin}/signin`,
    });
    if (result.status === "error") {
      setGooglePending(false);
      setError(
        `Could not start Google sign-in: ${errorText(
          "cause" in result.userError ? result.userError.cause : result.userError,
        )}`,
      );
    }
  }

  async function onEmail(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const result = await sendMagicLink({ email: email.trim() });
    if (result.success) {
      setSentTo(email.trim());
      return;
    }
    const code = result.userError.error;
    setError(
      code === "OTHER_ERROR" && "cause" in result.userError
        ? `Could not send the email: ${errorText(result.userError.cause)}`
        : code === "INVALID_EMAIL"
          ? "That email address doesn't look right."
          : code === "RATE_LIMITED"
            ? "Too many emails requested. Wait a minute and try again."
            : `Could not send the email (${code}).`,
    );
  }

  const busy = isLoading || isAuthenticated || githubPending || googlePending;

  return (
    <div className="w-full max-w-sm flex flex-col gap-6 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-8 shadow-sm">
      <div className="flex flex-col gap-1 text-center">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
          Sign in
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Use GitHub, Google, or get a sign-in link by email.
        </p>
      </div>

      <div className="flex flex-col gap-2.5">
        <button
          type="button"
          onClick={() => void onGithub()}
          disabled={busy}
          className="flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 rounded-lg px-4 py-2.5 text-sm font-medium cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true" fill="currentColor">
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
          </svg>
          {githubPending ? "Redirecting to GitHub…" : "Continue with GitHub"}
        </button>

        <button
          type="button"
          onClick={() => void onGoogle()}
          disabled={busy}
          className="flex items-center justify-center gap-2 bg-white hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg px-4 py-2.5 text-sm font-medium cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.3 0 6.08-1.09 8.11-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.23 1.18-3.26 0-6.02-2.2-7-5.16H1.01v3.14C3.05 21.2 7.24 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5 14.01c-.25-.74-.39-1.54-.39-2.36 0-.82.14-1.62.39-2.36V6.15H1.01C.37 7.43 0 8.87 0 10.39s.37 2.96 1.01 4.24l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.79 0 3.41.62 4.68 1.82l3.51-3.51C18.07 1.19 15.3 0 12 0 7.24 0 3.05 2.8 1.01 6.85l3.99 3.14c.98-2.96 3.74-5.24 7-5.24Z"
            />
          </svg>
          {googlePending ? "Redirecting to Google…" : "Continue with Google"}
        </button>
      </div>

      <div className="flex items-center gap-3 text-xs text-slate-500">
        <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
        or
        <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
      </div>

      {sentTo !== null ? (
        <div className="flex flex-col gap-2 text-center">
          <p className="text-sm text-slate-700 dark:text-slate-300">
            We sent a sign-in link to <strong>{sentTo}</strong>. Open it in
            this browser within 10 minutes.
          </p>
          <button
            type="button"
            onClick={() => setSentTo(null)}
            className="text-sm underline text-slate-600 dark:text-slate-400 cursor-pointer"
          >
            Use a different email
          </button>
        </div>
      ) : (
        <form onSubmit={(e) => void onEmail(e)} className="flex flex-col gap-3">
          <input
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-slate-400"
          />
          <button
            type="submit"
            disabled={busy || pending}
            className="bg-slate-700 hover:bg-slate-800 dark:bg-slate-600 dark:hover:bg-slate-500 text-white rounded-lg px-4 py-2.5 text-sm font-medium cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {pending ? "Sending…" : "Email me a sign-in link"}
          </button>
        </form>
      )}

      {(error ?? oauthError) !== null && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400 text-center">
          {error ?? oauthError}
        </p>
      )}
    </div>
  );
}
