/**
 * URL validation utilities to prevent XSS attacks via javascript: URLs
 */

/**
 * Validates if a URL is safe to open in window.open()
 * Only allows http, https, and data URLs with safe MIME types
 * Blocks javascript:, vbscript:, and other dangerous schemes
 */
export function isValidUrl(url: string): boolean {
  if (!url || typeof url !== "string") {
    return false
  }

  try {
    const urlObj = new URL(url)
    const protocol = urlObj.protocol.toLowerCase()

    // Block dangerous protocols
    const dangerousProtocols = [
      "javascript:",
      "vbscript:",
      "data:",
      "file:",
      "ftp:",
      "blob:",
      "about:",
      "chrome:",
      "chrome-extension:",
      "moz-extension:",
      "ms-appx:",
      "ms-appx-web:",
      "edge:",
      "opera:",
      "safari:",
      "webkit:",
    ]

    if (dangerousProtocols.includes(protocol)) {
      return false
    }

    // Only allow http and https
    if (protocol !== "http:" && protocol !== "https:") {
      return false
    }

    // Additional validation for hostname
    const hostname = urlObj.hostname.toLowerCase()

    // Block localhost and private IPs in production
    if (process.env.NODE_ENV === "production") {
      if (
        hostname === "localhost" ||
        hostname === "127.0.0.1" ||
        hostname.startsWith("192.168.") ||
        hostname.startsWith("10.") ||
        hostname.startsWith("172.") ||
        hostname.includes("..") // Prevent directory traversal
      ) {
        return false
      }
    }

    return true
  } catch (error) {
    // Invalid URL format
    return false
  }
}

/**
 * Safely opens a URL in a new window/tab
 * Validates the URL before opening to prevent XSS attacks
 * Uses noopener to prevent reverse tabnabbing attacks
 */
export function safeWindowOpen(url: string, target: string = "_blank"): void {
  if (!isValidUrl(url)) {
    return
  }

  window.open(url, target, "noopener,noreferrer")
}

/**
 * Validates if a URL is safe for downloading files
 * More restrictive than isValidUrl - only allows trusted domains
 */
export function isValidDownloadUrl(url: string): boolean {
  if (!isValidUrl(url)) {
    return false
  }

  try {
    const urlObj = new URL(url)
    const hostname = urlObj.hostname.toLowerCase()

    const trustedDomains = [
      "ssendapi.ivan-web-ib.workers.dev",
      "https://pub-d3764a5c105843c1b92ca4017769f36f.r2.dev",
    ]

    return trustedDomains.some(
      (domain) => hostname === domain || hostname.endsWith("." + domain),
    )
  } catch (error) {
    return false
  }
}
