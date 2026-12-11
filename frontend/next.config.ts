import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep Russian URLs unprefixed and preserve query strings on both paths.
  async redirects() {
    return [
      { source: "/ru", destination: "/", permanent: false },
      { source: "/ru/:path+", destination: "/:path+", permanent: false },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/ru" },
        {
          source: "/:path((?!(?:ru|en)(?:/|$)|_next/|api/|.*\\..*).+)",
          destination: "/ru/:path",
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async headers() {
    return [
      {
        source: "/.well-known/apple-app-site-association",
        headers: [
          {
            key: "Content-Type",
            value: "application/json",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
