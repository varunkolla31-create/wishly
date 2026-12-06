import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ["@node-rs/argon2", "pg", "@google/genai"],
  poweredByHeader: false,
  outputFileTracingRoot: projectRoot,
  images: {
    remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com" }],
  },
  /**
   * Auth lives at /sign-in (Clerk catch-all). /login is a common shorthand in
   * shared links and bookmarks; redirect it instead of showing a 404, keeping
   * any ?redirect= / ?redirect_url= query so the handoff still works.
   */
  async redirects() {
    return [
      { source: "/login", destination: "/sign-in", permanent: false },
      { source: "/login/:path*", destination: "/sign-in/:path*", permanent: false },
    ];
  },
  async headers() {
    const csp = [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "frame-ancestors 'none'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.youtube.com https://*.clerk.accounts.dev https://clerk.com https://*.clerk.com https://challenges.cloudflare.com",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https://i.ytimg.com https://*.ytimg.com https://img.clerk.com https://*.clerk.com https://*.r2.cloudflarestorage.com https://*.amazonaws.com",
      "font-src 'self' data:",
      "connect-src 'self' ws: https://*.clerk.accounts.dev https://clerk.com https://*.clerk.com https://api.clerk.com https://clerk-telemetry.com https://challenges.cloudflare.com https://*.r2.cloudflarestorage.com https://*.amazonaws.com",
      "frame-src https://www.youtube-nocookie.com https://www.youtube.com https://challenges.cloudflare.com https://*.clerk.accounts.dev",
      "media-src 'self' blob: https://*.r2.cloudflarestorage.com https://*.amazonaws.com",
      "worker-src 'self' blob:",
      "form-action 'self' https://*.clerk.accounts.dev https://clerk.com",
    ].join("; ");
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: csp },
        ],
      },
      {
        source: "/w/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/c/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/contribute/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/manage/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
