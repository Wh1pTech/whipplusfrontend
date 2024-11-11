/** @type {import('next').NextConfig} */
// import withPWA from "@ducanh2912/next-pwa";
import withPWAInit from "@ducanh2912/next-pwa";
const nextConfig = withPWAInit({
  reactStrictMode: true,
});

export default nextConfig;
