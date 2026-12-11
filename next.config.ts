import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Canonical URLs have no trailing slash; /path/ redirects (308) to /path.
  trailingSlash: false,
}

export default nextConfig
