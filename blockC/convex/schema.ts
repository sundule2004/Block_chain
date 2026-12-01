// convex/schema.ts
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    name: v.optional(v.string()),
    email: v.optional(v.string()),
    image: v.optional(v.string()), // Changed from avatarUrl to match convex/users.ts
    role: v.optional(v.union(v.literal("admin"), v.literal("member"))),
  }).index("by_email", ["email"]),

  // Added to match the default convex/myFunctions.ts starter file
  numbers: defineTable({
    value: v.number(),
  }),

  posts: defineTable({
    authorId: v.id("users"),
    content: v.string(),
  }).index("by_author", ["authorId"]),
});
