"use client";

import { useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { useAuthActions } from "@convex-dev/auth/react";
import { api } from "@/convex/_generated/api";

export default function Home() {
  const viewer = useQuery(api.users.viewer);
  const { signOut } = useAuthActions();
  const router = useRouter();

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6 p-6">
      {viewer === undefined ? (
        <p className="text-slate-500">Loading…</p>
      ) : (
        <>
          {viewer?.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={viewer.image} alt="" width={72} height={72} className="rounded-full" />
          )}
          <h1 className="text-3xl font-semibold text-slate-900 dark:text-slate-100">
            Welcome, {viewer?.name ?? "there"}!
          </h1>
          <button
            type="button"
            onClick={() =>
              void signOut().then(() => router.replace("/signin"))
            }
            className="bg-slate-700 hover:bg-slate-800 text-white rounded-lg px-4 py-2 text-sm font-medium cursor-pointer"
          >
            Sign out
          </button>
        </>
      )}
    </main>
  );
}
