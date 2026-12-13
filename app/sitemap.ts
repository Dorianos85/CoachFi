import type { MetadataRoute } from "next";
import { guidePaths, publicPages, siteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...Object.keys(publicPages).map(path => ({ url: siteUrl + path })),
    ...Object.values(guidePaths).map(path => ({
      url: siteUrl + path,
      alternates: { languages: { pl: siteUrl + guidePaths.pl, en: siteUrl + guidePaths.en, "x-default": siteUrl + guidePaths.en } },
    })),
  ];
}
