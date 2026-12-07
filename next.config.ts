import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Ikon "N" bawaan Next (hanya mode dev) menutupi pojok kiri-bawah sidebar. Error overlay tetap muncul.
  devIndicators: false,
};

export default nextConfig;
