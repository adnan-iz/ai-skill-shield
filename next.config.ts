import type { NextConfig } from "next";

const isProduction = process.env.NODE_ENV === "production";

function buildContentSecurityPolicy() {
  const scriptSources = ["https://www.googletagmanager.com/gtag/js", "'self'", "'unsafe-inline'"];

  if (!isProduction) {
    scriptSources.push("'unsafe-eval'");
  }

  return [
    "default-src 'self'",
    `script-src ${scriptSources.join(" ")}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "img-src 'self' blob: data:",
    "font-src 'self' https://fonts.gstatic.com",
    "connect-src 'self' https://api.github.com https://raw.githubusercontent.com https://www.google-analytics.com https://region1.google-analytics.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(isProduction ? ["upgrade-insecure-requests"] : []),
  ].join("; ");
}

const nextConfig: NextConfig = {
  // Vercel's Next 16.3 adapter conflicts with standalone output during tracing.
  // Keep standalone artifacts for Docker builds, but let Vercel use its native output.
  ...(process.env.VERCEL ? {} : { output: "standalone" }),
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "ai-skill-shield.vercel.app" }],
        destination: "https://ai-skill-shield.suppeng.com/:path*",
        permanent: true,
      },
      {
        // Pages only: webhook senders, API clients and README badges keep working on the old host.
        source: "/:path((?!api/).*)",
        has: [{ type: "host", value: "aiskillshield.suppeng.com" }],
        destination: "https://ai-skill-shield.suppeng.com/:path",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-XSS-Protection", value: "1; mode=block" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Content-Security-Policy",
            value: buildContentSecurityPolicy(),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
