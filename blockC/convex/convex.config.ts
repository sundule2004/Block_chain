import { defineApp } from "convex/server";
import { v } from "convex/values";
import auth from "@convex-dev/auth/convex.config.js";
import authGithub from "@convex-dev/auth/components/github/convex.config.js";
import authEmail from "@convex-dev/auth/components/email/convex.config.js";
import resend from "@convex-dev/resend/convex.config.js";
import authGoogle from "@convex-dev/auth/components/google/convex.config.js";


const app = defineApp({
  env: {
    AUTH_GITHUB_ID: v.string(),
    AUTH_GITHUB_SECRET: v.string(),
    RESEND_API_KEY: v.optional(v.string()),
    AUTH_EMAIL_FROM: v.optional(v.string()),
    SITE_URL: v.optional(v.string()),
    AUTH_GOOGLE_ID: v.string(),
AUTH_GOOGLE_SECRET: v.string(),
  },
});

app.use(auth);
app.use(authGithub, {
  httpPrefix: "/oauth/github",
  env: {
    CLIENT_ID: app.env.AUTH_GITHUB_ID,
    CLIENT_SECRET: app.env.AUTH_GITHUB_SECRET,
  },
});
app.use(authGoogle, {
  httpPrefix: "/oauth/google",
  env: {
    CLIENT_ID: app.env.AUTH_GOOGLE_ID,
    CLIENT_SECRET: app.env.AUTH_GOOGLE_SECRET,
  },
});
app.use(authEmail);
app.use(resend);

export default app;
