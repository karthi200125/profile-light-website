import type { Metadata } from "next";
import type { Project } from "@prisma/client";
import { siteConfig } from "@/constants/site";
import { buildBreadcrumbSchema } from "@/lib/schema";

export const portfolioTitle = "Profile Lighting Projects in Bangalore and Tamil Nadu";
export const portfolioDescription = "Explore StraightLine lighting installations for homes, offices and retail spaces, with before and after photos and design details.";
export const portfolioTrail = [
    { name: "Home", href: "/" },
    { name: "Projects", href: "/projects" },
];

export function projectMetadata(path: string, title: string, copy: string, image?: string): Metadata {
    const url = siteConfig.url + path;
    const description = copy.trim().replace(/\s+/g, " ").slice(0, 180);
    const images = [{ url: new URL(image || siteConfig.ogImage || "/logo.webp", siteConfig.url).href, alt: title }];
    return {
        title, description, alternates: { canonical: url },
        openGraph: { type: "website", title, description, url, images, locale: "en_IN", siteName: siteConfig.name },
        twitter: { card: "summary_large_image", title, description, images },
    };
}

export function collectionSchema(projects: Project[], category?: { name: string; slug: string }) {
    const trail = [...portfolioTrail];
    if (category) trail.push({ name: category.name, href: "/projects/" + category.slug });
    return {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: category ? category.name + " lighting projects" : portfolioTitle,
        url: siteConfig.url + trail[trail.length - 1].href,
        isPartOf: { "@id": siteConfig.url + "/#website" },
        breadcrumb: buildBreadcrumbSchema(trail),
        mainEntity: {
            "@type": "ItemList",
            numberOfItems: projects.length,
            itemListElement: projects.map((project, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: project.title,
                url: siteConfig.url + "/projects/work/" + project.slug,
            })),
        },
    };
}
