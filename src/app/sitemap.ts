import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return [
    { url: `${base}/`, lastModified: new Date(), priority: 1.0 },
    { url: `${base}/explore`, lastModified: new Date(), priority: 0.9 },
    { url: `${base}/companies`, lastModified: new Date(), priority: 0.8 },
    { url: `${base}/login`, lastModified: new Date(), priority: 0.5 },
    { url: `${base}/signup`, lastModified: new Date(), priority: 0.6 },
  ];
}
