
import { MetadataRoute } from "next";

import { siteConfig } from "@/constants/site";
import { getLocationsByPriority } from "@/data/locations";
import { prisma } from "@/lib/prisma";

const createUrl = (path: string) =>
    `${siteConfig.url}${path}`;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const staticPages: MetadataRoute.Sitemap = [
        {
            url: createUrl("/"),
            changeFrequency: "weekly",
            priority: 1,
        },

        {
            url: createUrl("/privacy-policy"),
            changeFrequency: "yearly",
            priority: 0.3,
        },

        {
            url: createUrl("/terms-and-conditions"),
            changeFrequency: "yearly",
            priority: 0.3,
        },
        {
            url: createUrl("/projects"),
            changeFrequency: "weekly",
            priority: 0.9,
        },
    ];

    const locationPages: MetadataRoute.Sitemap =
        getLocationsByPriority().map((location) => ({
            url: createUrl(location.canonicalPath),
            changeFrequency: location.changefreq,
            priority: location.priority,
        }));

    const [categories, projects] = await Promise.all([
        prisma.category.findMany({
            where: { isActive: true },
            select: { slug: true, updatedAt: true },
        }),
        prisma.project.findMany({
            where: { isPublished: true },
            select: {
                slug: true, updatedAt: true, beforeImage: true, afterImage: true,
                galleryImages: { select: { url: true } },
            },
        }),
    ]);
    const projectPages: MetadataRoute.Sitemap = projects.map(project => ({
        url: createUrl("/projects/work/" + project.slug),
        lastModified: project.updatedAt,
        images: [project.afterImage, project.beforeImage, ...project.galleryImages.map(photo => photo.url)]
            .map(src => new URL(src, siteConfig.url).href),
    }));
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
        ...projectPages,
    ];
}