import { getCloudflareContext } from "@opennextjs/cloudflare";

export type SettingName = "API_BASE_URL" | "INTERNAL_KEY" | "SITE_URL";

/**
 * Server only. `next dev` exposes .dev.vars through the Cloudflare context, not
 * process.env. At build time there is no context, so process.env (.env*) is used.
 */
export function serverEnv(name: SettingName): string | undefined {
  try {
    const env = getCloudflareContext().env as unknown as Record<string, string | undefined>;
    if (env[name]) return env[name];
  } catch {
    // no Cloudflare context (build time)
  }
  return process.env[name];
}
