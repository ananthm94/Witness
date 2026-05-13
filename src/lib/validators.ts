import { z } from "zod";
import { CATEGORIES, MIN_DURATION_DAYS, MAX_DURATION_DAYS, MAX_UPDATE_LENGTH, REACTIONS } from "./constants";

export const signupSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(20, "Username must be at most 20 characters")
    .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const commitmentSchema = z.object({
  title: z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(100, "Title must be at most 100 characters"),
  category: z.enum(CATEGORIES),
  duration_days: z
    .number()
    .int()
    .min(MIN_DURATION_DAYS, `Minimum ${MIN_DURATION_DAYS} days`)
    .max(MAX_DURATION_DAYS, `Maximum ${MAX_DURATION_DAYS} days`),
});

export const updateSchema = z.object({
  content: z
    .string()
    .min(1, "Update cannot be empty")
    .max(MAX_UPDATE_LENGTH, `Update must be at most ${MAX_UPDATE_LENGTH} characters`),
});

export const reactionSchema = z.object({
  update_id: z.string().uuid(),
  reaction: z.enum(REACTIONS),
});

export const inviteByUsernameSchema = z.object({
  commitment_id: z.string().uuid(),
  username: z.string().min(3),
});

export const profileUpdateSchema = z.object({
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(20, "Username must be at most 20 characters")
    .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores")
    .optional(),
});
