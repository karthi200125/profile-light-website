
import { MetadataRoute } from "next";

import { siteConfig } from "@/constants/site";
import { getLocationsByPriority } from "@/data/locations";
import { getActiveCategories } from "@/action/category/queries";

const createUrl = (path: string) =>
    `${siteConfig.url}${path}`;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const staticPages: MetadataRoute.Sitemap = [
        {
            url: createUrl("/"),
            lastModified: new Date(),
            changeFrequency: "weekly",
            priority: 1,
        },

        {
            url: createUrl("/privacy-policy"),
            lastModified: new Date(),
            changeFrequency: "yearly",
            priority: 0.3,
        },

        {
            url: createUrl("/terms-and-conditions"),
            lastModified: new Date(),
            changeFrequency: "yearly",
            priority: 0.3,
        },
        {
            url: createUrl("/projects"),
            lastModified: new Date(),
            changeFrequency: "weekly",
            priority: 0.9,
        },
    ];

    const locationPages: MetadataRoute.Sitemap =
        getLocationsByPriority().map((location) => ({
            url: createUrl(location.canonicalPath),
            lastModified: new Date(),
            changeFrequency: location.changefreq,
            priority: location.priority,
        }));

    const categories = await getActiveCategories();
    const categoryPages: MetadataRoute.Sitemap = categories.map((category) => ({
        url: createUrl(`/projects/${category.slug}`),
        lastModified: category.updatedAt,
        changeFrequency: "weekly",
        priority: 0.8,
    }));

    return [
        ...staticPages,
        ...locationPages,
        ...categoryPages,
    ];
}