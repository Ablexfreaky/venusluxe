import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
  },
];

// Set by `npm run build:infinityfree`: plain files for hosts without Node.js.
const isStatic = process.env.STATIC_EXPORT === "1";

const shared: NextConfig = {
  poweredByHeader: false,
  turbopack: { root: process.cwd() },
};

const nextConfig: NextConfig = isStatic
  ? {
      ...shared,
      output: "export",
      trailingSlash: true,
      // Leaves out route.node.ts (the Node contact API). PHP handles the form instead.
      pageExtensions: ["tsx", "ts"],
      images: { loader: "custom", loaderFile: "./image-loader.ts", deviceSizes: [640, 1080, 1600, 2400], imageSizes: [384] },
    }
  : {
      ...shared,
      pageExtensions: ["tsx", "ts", "node.ts"],
      images: { formats: ["image/avif", "image/webp"] },
      async headers() {
        return [{ source: "/:path*", headers: securityHeaders }];
      },
    };

export default nextConfig;
