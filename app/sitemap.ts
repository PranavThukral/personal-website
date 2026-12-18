import type { MetadataRoute } from "next";
import { site, entries } from "./portfolio";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, changeFrequency: "monthly", priority: 1 },
    { url: `${site.url}/about`, priority: 0.8 },
    ...entries.map((entry) => ({
      url: `${site.url}/${entry.kind}/${entry.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
