/** @type {import('next').NextConfig} */
const withPWA = require("next-pwa")({
  dest: "public", // Output directory for PWA files
  register: true, // Register the service worker
  skipWaiting: true, // Activate the new service worker immediately
  // Add other PWA options as needed, e.g., runtimeCaching
});

module.exports = withPWA({
  // Your other Next.js configurations
  reactStrictMode: true,
});
