/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: { instrumentationHook: true },
  images: { unoptimized: true }
};
export default nextConfig;
