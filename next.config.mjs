/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
  outputFileTracingIncludes: { "/opengraph-image": ["./src/fonts/bricolage-og.woff", "./public/brand/shry-logo-dark.svg"] },
  async redirects() {
    return [
      // one address for the site: www and the old service links go to their permanent home
      { source: "/:path*", has: [{ type: "host", value: "www.shry.in" }], destination: "https://shry.in/:path*", permanent: true },
      { source: "/services/build", destination: "/services/software-development", permanent: true },
      { source: "/services/connect", destination: "/services/integrations-automation", permanent: true },
      { source: "/services/operate", destination: "/services/website-maintenance", permanent: true },
      { source: "/services/ai-automation", destination: "/ai-automation", permanent: true },
      { source: "/blog", destination: "/guides", permanent: true },
    ];
  },
  async headers() {
    const cache = [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }];
    return [
      ...["/3d/:path*", "/work/:project/:file(.*\\.webp)", "/team/:path*", "/brand/:path*"].map((source) => ({ source, headers: cache })),
      { source: "/:path*", headers: [{ key: "X-Content-Type-Options", value: "nosniff" }, { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }] },
    ];
  },
};
export default nextConfig;
