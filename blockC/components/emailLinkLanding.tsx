"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/convex/_generated/api";
import { useSignInWithEmailMagicLink } from "@convex-dev/auth/methods/email-magic-link/react";

export function EmailLinkLanding({ emailCode }: { emailCode: string }) {
  const router = useRouter();
  const state = useSignInWithEmailMagicLink(api.auth, { emailCode });

  useEffect(() => {
    if (state.status === "complete") router.replace("/");
  }, [state.status, router]);

  if (state.status !== "error") {
    return <p className="text-slate-600 dark:text-slate-400">Signing you in…</p>;
  }

  const code = state.userError.error;
  const message =
    code === "MISSING_SECRET"
      ? "Open the link in the same browser you requested it from."
      : code === "OTHER_ERROR"
        ? "Something went wrong signing you in."
        : "This link has expired or was already used.";

  return (
    <div className="flex flex-col gap-3 text-center">
      <p className="text-slate-800 dark:text-slate-200">{message}</p>
      <Link href="/signin" className="underline text-slate-600 dark:text-slate-400">
        Back to sign in
      </Link>
    </div>
  );
}
