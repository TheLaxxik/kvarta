import type { NextConfig } from "next";

const ADMIN_URL = process.env.ADMIN_URL || "https://admin.esticode.sk/cms";

const nextConfig: NextConfig = {
  // Serverový build (Vercel): obsah z Esticode Admin sa obnovuje cez ISR (revalidate 60 s).
  images: {
    remotePatterns: [
      // Médiá z Esticode Admin (Vercel Blob, public store).
      new URL("https://*.public.blob.vercel-storage.com/**"),
      // Fotky dizajnu webu.
      new URL("https://images.unsplash.com/**"),
    ],
  },
  turbopack: { root: process.cwd() },
  async redirects() {
    return [
      {
        source: "/admin",
        destination: ADMIN_URL,
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
