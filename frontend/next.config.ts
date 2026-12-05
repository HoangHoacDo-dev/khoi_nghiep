import type { NextConfig } from "next";

const isGitHubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = isGitHubPages
  ? {
      // Next.js static export cannot run with PPR enabled by Cache Components.
      output: "export",
      basePath: "/khoi_nghiep",
      trailingSlash: true,
    }
  : {
      cacheComponents: true,
      partialPrefetching: true,
    };

export default nextConfig;
