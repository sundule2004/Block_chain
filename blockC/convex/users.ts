import { internalMutation, query } from "./_generated/server";
import { components } from "./_generated/api";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { vGithubProfile } from "@convex-dev/auth/methods/github/server";

// One `method` validator for every sign-in method the app enables.
const vMethod = v.union(
  v.object({ name: v.literal("github"), profile: vGithubProfile }),
  v.object({ name: v.literal("emailMagicLink"), profile: v.object({}) }),
);

// Convex Auth calls this when someone signs in for the first time.
export const createUser = internalMutation({
  args: { method: vMethod },
  returns: v.id("users"),
  handler: async (ctx, { method }) => {
    if (method.name === "github") {
      return await ctx.db.insert("users", {
        name: method.profile.name ?? method.profile.login,
        image: method.profile.avatarUrl,
      });
    }
    return await ctx.db.insert("users", {});
  },
});

// Runs on every sign-in: keep the GitHub name and avatar current.
export const onSignIn = internalMutation({
  args: { method: vMethod, userId: v.id("users") },
  returns: v.null(),
  handler: async (ctx, { method, userId }) => {
    if (method.name === "github") {
      await ctx.db.patch("users", userId, {
        name: method.profile.name ?? method.profile.login,
        image: method.profile.avatarUrl,
      });
    }
    return null;
  },
});

// The signed-in user, or null when signed out.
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
    const email = await ctx.runQuery(
      components.authEmail.verifiedEmails.getPrimaryEmail,
      { userId },
    );
    const name = user.name ?? email?.split("@")[0] ?? "there";
    return { name, email, image: user.image ?? null };
  },
});
