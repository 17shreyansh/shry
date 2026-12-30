/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
  outputFileTracingIncludes: { "/opengraph-image": ["./src/fonts/bricolage-og.woff", "./public/brand/shry-logo-dark.svg"] },
  async headers() {
    return [{ source: "/3d/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }] }];
  },
};
export default nextConfig;
