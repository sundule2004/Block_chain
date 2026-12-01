import { defineApp } from "convex/server";
import { v } from "convex/values";
import auth from "@convex-dev/auth/convex.config.js";
import authGithub from "@convex-dev/auth/components/github/convex.config.js";
import authEmail from "@convex-dev/auth/components/email/convex.config.js";
import resend from "@convex-dev/resend/convex.config.js";

const app = defineApp({
  env: {
    // GitHub OAuth app (https://github.com/settings/developers).
    // Callback URL to register: <CONVEX_SITE_URL>/oauth/github/callback
    AUTH_GITHUB_CLIENT_ID: v.string(),
    AUTH_GITHUB_CLIENT_SECRET: v.string(),
    // Resend API key (https://resend.com/api-keys).
    RESEND_API_KEY: v.string(),
    // From address for sign-in emails. Must be on a domain verified in Resend.
    // Defaults to Resend's test sender, which only delivers to your own
    // Resend account email.
    AUTH_EMAIL_FROM: v.optional(v.string()),
    // The frontend origin, e.g. http://localhost:3000 or https://app.example.com
    SITE_URL: v.optional(v.string()),
  },
});

app.use(auth);
app.use(authGithub, {
  httpPrefix: "/oauth/github",
  env: {
    CLIENT_ID: app.env.AUTH_GITHUB_CLIENT_ID,
    CLIENT_SECRET: app.env.AUTH_GITHUB_CLIENT_SECRET,
  },
});
app.use(authEmail);
app.use(resend);

export default app;
