import { setupConvexAuthServer } from "@convex-dev/auth/ssr";
import { api } from "@/convex/_generated/api";

// Creates the sign-in, refresh and sign-out route handlers under `app/auth/`.
export const auth = setupConvexAuthServer({
  convexUrl: process.env.NEXT_PUBLIC_CONVEX_URL!,
  refreshSession: api.auth.refreshSession,
  signOut: api.auth.signOut,
  // The sign-in route rejects any function not listed here. Only the
  // functions that mint a session go here.
  signIn: [api.auth.completeSignInWithGithub, api.auth.signInWithEmailMagicLink],
  cookieOptions: { secure: process.env.NODE_ENV === "production" },
});
