const getSecurityHeaders = () => {
  const isProd = process.env.NODE_ENV === "production";

  const API_URL = "https://db-exam-api.popovicmarko1343.workers.dev";

  const csp = {
    "default-src": ["'self'"],
    "script-src": [
      "'self'",
      "'unsafe-inline'",
      "'unsafe-eval'",
      "https://static.cloudflareinsights.com",
    ],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": [
      "'self'",
      "blob:",
      "data:",
      API_URL,
      "https://*.r2.dev",
      "https://tile.openstreetmap.org",     // <--- ADD THIS (matches apex domain)
      "https://*.tile.openstreetmap.org",   // <--- KEEP THIS (matches subdomains)
      "https://*.arcgisonline.com",
      "https://server.arcgisonline.com",
      "https://services.arcgisonline.com",
    ],
    "connect-src": [
      "'self'",
      "http://127.0.0.1:8787",
      API_URL,
      "https://cloudflareinsights.com",
      "https://*.arcgisonline.com",
      "https://server.arcgisonline.com",
      "https://services.arcgisonline.com",
    ],
    "font-src": ["'self'", "data:"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
    "upgrade-insecure-requests": [],
    "worker-src": ["'self'", "blob:"],
  };

  const cspString = Object.entries(csp)
    .map(([key, values]) => `${key} ${values.join(" ")}`)
    .join("; ");

  return {
    "Content-Security-Policy": cspString,
    "Referrer-Policy": "origin-when-cross-origin",
    "X-Frame-Options": "DENY",
    "X-Content-Type-Options": "nosniff",
    "X-DNS-Prefetch-Control": "on",
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  };
};

module.exports = { getSecurityHeaders };
