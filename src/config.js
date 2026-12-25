require("dotenv").config();
const { z } = require("zod");

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  PORT: z.coerce.number().default(3000),
  API_KEYS: z.string().min(1),
  JWT_SECRET: z.string().min(16, "JWT_SECRET must be at least 16 characters"),
  JWT_EXPIRES_IN: z.string().default("15m"),
  REINVY_CORE_URL: z.string().url().default("http://reinvy-core:3001"),
  REINVY_SERVICE_KEY: z.string().min(1, "REINVY_SERVICE_KEY is required"),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error("[Config] Invalid environment variables:");
  parsed.error.errors.forEach((e) =>
    console.error(` - ${e.path.join(".")}: ${e.message}`),
  );
  process.exit(1);
}

module.exports = parsed.data;
const accounts = new Map(),
  activeKeys = new Map();
const { createHash } = require("node:crypto");
for (const entry of parsed.data.API_KEYS.split(",")) {
  const [id, key, ...rest] = entry.trim().split(":");
  if (
    !/^[\w-]{1,100}$/.test(id) ||
    !key ||
    rest.length ||
    accounts.has(key) ||
    (parsed.data.NODE_ENV === "production" && key.length < 32)
  )
    throw Error("Invalid API_KEYS configuration");
  const keyId = createHash("sha256").update(key).digest("hex");
  accounts.set(key, { id, keyId });
  activeKeys.set(keyId, id);
}
Object.assign(module.exports, { accounts, activeKeys });
