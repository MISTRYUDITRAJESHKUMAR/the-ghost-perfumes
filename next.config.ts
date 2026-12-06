import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  env: {
    DATABASE_URL: process.env.DATABASE_URL || "file:./dev.db",
  },
  outputFileTracingRoot: path.join(__dirname),
  outputFileTracingIncludes: {
    "/*": ["./prisma/dev.db", "./public/models/**/*", "./public/uploads/**/*"],
  },
};

export default nextConfig;
