import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  transpilePackages: ["@townnext/shared"],
  agentRules: false, // stop `next dev` writing AGENTS.md
};

// Lets `next dev` read .dev.vars and Cloudflare bindings.
initOpenNextCloudflareForDev();

export default nextConfig;
