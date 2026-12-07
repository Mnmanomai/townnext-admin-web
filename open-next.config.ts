import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Serves build-time pages from Workers static assets (no R2/KV; no revalidation).
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
});
