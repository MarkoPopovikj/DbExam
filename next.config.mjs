/** @type {import('next').NextConfig} */
import { createRequire } from "module"
import { dirname } from "path"
import { fileURLToPath } from "url"

const require = createRequire(import.meta.url)
const { getSecurityHeaders } = require("./src/lib/csp.js")

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  experimental: {
    optimizeCss: true,
    optimizePackageImports: [
      "@remixicon/react",
      "@radix-ui/react-dialog",
      "@radix-ui/react-dropdown-menu",
      "@radix-ui/react-popover",
      "@radix-ui/react-select",
      "@radix-ui/react-tabs",
      "@radix-ui/react-tooltip",
      "@tanstack/react-table",
      "@tanstack/react-query",
      "recharts",
      "date-fns",
      "jose",
      "ky",
      "clsx",
      "tailwind-merge",
    ],
    optimizeServerReact: true,
    serverComponentsHmrCache: true,
  },
  turbopack: {
    rules: {
      "*.svg": {
        loaders: ["@svgr/webpack"],
        as: "*.js",
      },
    },
  },
  compress: true,
  poweredByHeader: false,
  generateEtags: false,
  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production"
        ? {
            exclude: ["error", "warn"],
          }
        : false,
  },
  images: {
    formats: ["image/webp", "image/avif"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "db-exam.popovicmarko1343.workers.dev",
        port: "",
        pathname: "/_next/image",
      },
    ],
  },
  outputFileTracingRoot: __dirname,
  async headers() {
    const securityHeaders = getSecurityHeaders()
    const corsHeaders = [
      { key: "Access-Control-Allow-Origin", value: "*" },
      {
        key: "Access-Control-Allow-Methods",
        value: "GET, POST, PUT, PATCH, DELETE, OPTIONS, HEAD",
      },
      {
        key: "Access-Control-Allow-Headers",
        value: "Origin, X-Requested-With, Content-Type, Accept, Authorization",
      },
      { key: "Access-Control-Max-Age", value: "86400" },
    ]

    return [
      {
        source: "/:path*",
        headers: corsHeaders,
      },
      {
        source: "/:path*",
        headers: Object.entries(securityHeaders).map(([key, value]) => ({
          key,
          value,
        })),
      },
      {
        source: "/:path*",
        headers: [
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains; preload",
          },
        ],
        has: [
          {
            type: "header",
            key: "x-forwarded-proto",
            value: "https",
          },
        ],
      },
    ]
  },
  async redirects() {
    return [
      {
        source: "/partners/add",
        destination: "/partners/add/basic",
        permanent: true,
      },
      {
        source: "/documents/templates/create",
        destination: "/documents/templates/create/details",
        permanent: true,
      },
    ]
  },
  async rewrites() {
    return [
      {
        source: "/beacon.min.js",
        destination:
          "https://static.cloudflareinsights.com/beacon.min.js/vcd15cbe7772f49c399c6a5babf22c1241717689176015",
      },
    ]
  },
  skipTrailingSlashRedirect: false,
}

export default nextConfig
