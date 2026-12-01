import { internalMutation, query } from "./_generated/server";
import { components } from "./_generated/api";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { vGithubProfile } from "@convex-dev/auth/methods/github/server";
import { vGoogleProfile } from "@convex-dev/auth/methods/google/server";

const vMethod = v.union(
  v.object({ name: v.literal("github"), profile: vGithubProfile }),
  v.object({ name: v.literal("google"), profile: vGoogleProfile }),
  v.object({
    name: v.literal("emailMagicLink"),
    profile: v.object({ email: v.optional(v.string()) }),
  }),
);

// Helper to extract a verified email from any sign-in method
function getVerifiedEmail(
  method:
    | { name: "github"; profile: { email?: string; emailVerified: boolean } }
    | { name: "google"; profile: { email?: string; emailVerified: boolean } }
    | { name: "emailMagicLink"; profile: { email?: string } },
): string | undefined {
  if (method.name === "emailMagicLink") {
    return method.profile.email?.toLowerCase();
  }
  if (method.profile.emailVerified && method.profile.email) {
    return method.profile.email.toLowerCase();
  }
  return undefined;
}

export const createUser = internalMutation({
  args: { method: vMethod },
  returns: v.id("users"),
  handler: async (ctx, { method }) => {
    const verifiedEmail = getVerifiedEmail(method);

    // 1. If a user already exists with this verified email, link & reuse that account
    if (verifiedEmail) {
      const existingUser = await ctx.db
        .query("users")
        .withIndex("by_email", (q) => q.eq("email", verifiedEmail))
        .first();

      if (existingUser) {
        const updates: { name?: string; image?: string } = {};
        if (!existingUser.name) {
          if (method.name === "github") {
            updates.name = method.profile.name ?? method.profile.login;
          } else if (method.name === "google") {
            updates.name = method.profile.name ?? verifiedEmail.split("@")[0];
          }
        }
        if (!existingUser.image) {
          if (method.name === "github") updates.image = method.profile.avatarUrl;
          if (method.name === "google") updates.image = method.profile.picture;
        }
        if (Object.keys(updates).length > 0) {
          await ctx.db.patch("users", existingUser._id, updates);
        }
        return existingUser._id;
      }
    }

    // 2. Otherwise, create a brand-new user
    if (method.name === "github") {
      return await ctx.db.insert("users", {
        name: method.profile.name ?? method.profile.login,
        email: verifiedEmail,
        image: method.profile.avatarUrl,
      });
    }
    if (method.name === "google") {
      return await ctx.db.insert("users", {
        name: method.profile.name ?? verifiedEmail?.split("@")[0],
        email: verifiedEmail,
        image: method.profile.picture,
      });
    }
    return await ctx.db.insert("users", {
      email: verifiedEmail,
    });
  },
});

export const onSignIn = internalMutation({
  args: { method: vMethod, userId: v.id("users") },
  returns: v.null(),
  handler: async (ctx, { method, userId }) => {
    const verifiedEmail = getVerifiedEmail(method);
    if (method.name === "github") {
      await ctx.db.patch("users", userId, {
        name: method.profile.name ?? method.profile.login,
        image: method.profile.avatarUrl,
        ...(verifiedEmail ? { email: verifiedEmail } : {}),
      });
    } else if (method.name === "google") {
      await ctx.db.patch("users", userId, {
        name: method.profile.name ?? verifiedEmail?.split("@")[0],
        image: method.profile.picture,
        ...(verifiedEmail ? { email: verifiedEmail } : {}),
      });
    } else if (verifiedEmail) {
      await ctx.db.patch("users", userId, { email: verifiedEmail });
    }
    return null;
  },
});

export const viewer = query({
  args: {},
  returns: v.union(
    v.null(),
    v.object({
      name: v.string(),
      email: v.union(v.string(), v.null()),
      image: v.union(v.string(), v.null()),
    }),
  ),
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return null;
    const user = await ctx.db.get("users", userId);
    if (user === null) return null;
    const verifiedEmail = await ctx.runQuery(
      components.authEmail.verifiedEmails.getPrimaryEmail,
      { userId },
    );
    const email = user.email ?? verifiedEmail ?? null;
    const name = user.name ?? email?.split("@")[0] ?? "there";
    return { name, email, image: user.image ?? null };
  },
});
