import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  APP_URL: z.string().url(),
  NEXTAUTH_URL: z.string().url(),
  NEXTAUTH_SECRET: z.string().min(32),
  ALLOW_PUBLIC_REGISTRATION: z.enum(["true", "false"]).optional(),
  AGENT_API_HOST: z.string().min(1).optional(),
  LOGIN_RATE_LIMIT_MAX: z.string().regex(/^\d+$/).optional(),
  LOGIN_RATE_LIMIT_WINDOW_MS: z.string().regex(/^\d+$/).optional(),
  AGENT_API_RATE_LIMIT_MAX: z.string().regex(/^\d+$/).optional(),
  AGENT_API_RATE_LIMIT_WINDOW_MS: z.string().regex(/^\d+$/).optional()
});

export type AppEnv = z.infer<typeof envSchema>;

export function readEnv() {
  return envSchema.safeParse({
    DATABASE_URL: process.env.DATABASE_URL,
    APP_URL: process.env.APP_URL,
    NEXTAUTH_URL: process.env.NEXTAUTH_URL,
    NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
    ALLOW_PUBLIC_REGISTRATION: process.env.ALLOW_PUBLIC_REGISTRATION,
    AGENT_API_HOST: process.env.AGENT_API_HOST,
    LOGIN_RATE_LIMIT_MAX: process.env.LOGIN_RATE_LIMIT_MAX,
    LOGIN_RATE_LIMIT_WINDOW_MS: process.env.LOGIN_RATE_LIMIT_WINDOW_MS,
    AGENT_API_RATE_LIMIT_MAX: process.env.AGENT_API_RATE_LIMIT_MAX,
    AGENT_API_RATE_LIMIT_WINDOW_MS: process.env.AGENT_API_RATE_LIMIT_WINDOW_MS
  });
}

export function isPublicRegistrationEnabled() {
  return process.env.ALLOW_PUBLIC_REGISTRATION !== "false";
}

export function getAgentApiHost() {
  return process.env.AGENT_API_HOST?.trim().toLowerCase() || "";
}

function readNumberEnv(value: string | undefined, fallback: number) {
  if (!value) {
    return fallback;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function getLoginRateLimitConfig() {
  return {
    limit: readNumberEnv(process.env.LOGIN_RATE_LIMIT_MAX, 10),
    windowMs: readNumberEnv(process.env.LOGIN_RATE_LIMIT_WINDOW_MS, 60_000)
  };
}

export function getAgentApiRateLimitConfig() {
  return {
    limit: readNumberEnv(process.env.AGENT_API_RATE_LIMIT_MAX, 120),
    windowMs: readNumberEnv(process.env.AGENT_API_RATE_LIMIT_WINDOW_MS, 60_000)
  };
}
