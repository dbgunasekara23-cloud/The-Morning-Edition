/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "*.supabase.co",
      },
      {
        protocol: "https",
        hostname: "ichef.bbci.co.uk",
      },
      {
        protocol: "https",
        hostname: "*.bbci.co.uk",
      },
      {
        protocol: "https",
        hostname: "cdn.arstechnica.net",
      },
      {
        protocol: "https",
        hostname: "platform.theverge.com",
      },
      {
        protocol: "https",
        hostname: "cdn.vox-cdn.com",
      },
      {
        protocol: "https",
        hostname: "*.vox-cdn.com",
      },
      {
        protocol: "https",
        hostname: "npr.brightspotcdn.com",
      },
      {
        protocol: "https",
        hostname: "media.npr.org",
      },
      {
        protocol: "https",
        hostname: "wp.technologyreview.com",
      },
      {
        protocol: "https",
        hostname: "*.technologyreview.com",
      },
      {
        protocol: "https",
        hostname: "*.positive.news",
      },
      {
        protocol: "https",
        hostname: "*.goodnewsnetwork.org",
      },
      {
        protocol: "https",
        hostname: "huggingface.co",
      },
    ],
  },
};

module.exports = nextConfig;
