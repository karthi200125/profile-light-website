import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProjectBySlug } from "@/action/project/queries";
import FeaturedProjectCard from "@/components/FeaturedProjectCard";
import Container from "@/components/ui/Container";
import Section from "@/components/ui/Section";
import { siteConfig } from "@/constants/site";
import { getLocationsByPriority } from "@/data/locations";
import { portfolioTrail, projectMetadata } from "@/lib/project-seo";
import { buildBreadcrumbSchema, toJsonLd } from "@/lib/schema";

type Props = { params: Promise<{ slug: string }> };

const loadProject = cache(async (slug: string) => {
    const project = await getProjectBySlug(slug);
    if (!project) notFound();
    return project;
});

export async function generateMetadata({ params }: Props) {
    const project = await loadProject((await params).slug);
    const topic = /lighting/i.test(project.title) ? project.title : project.title + " Profile Lighting";
    return projectMetadata(
        "/projects/work/" + project.slug,
        topic + " in " + project.location,
        project.description,
        project.afterImage
    );
}

export default async function ProjectPage({ params }: Props) {
    const project = await loadProject((await params).slug);
    const path = "/projects/work/" + project.slug;
    const url = siteConfig.url + path;
    const trail = [...portfolioTrail];
    if (project.category.isActive) {
        trail.push({ name: project.category.name, href: "/projects/" + project.category.slug });
    }
    const area = getLocationsByPriority().find(location =>
        location.name.toLowerCase() === project.location.trim().toLowerCase()
    );
    const photos = [
        { url: project.afterImage, alt: project.title + " after installation" },
        { url: project.beforeImage, alt: project.title + " before installation" },
        ...project.galleryImages,
    ];
    const schema = {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": url + "#page",
        url,
        name: project.title,
        description: project.description,
        inLanguage: "en-IN",
        isPartOf: { "@id": siteConfig.url + "/#website" },
        publisher: { "@id": siteConfig.url + "/#organization" },
        dateModified: project.updatedAt.toISOString(),
        breadcrumb: buildBreadcrumbSchema([...trail, { name: project.title, href: path }]),
        mainEntity: {
            "@type": "CreativeWork",
            "@id": url + "#project",
            name: project.title,
            description: project.description,
            about: project.designFocus,
            creator: { "@id": siteConfig.url + "/#localbusiness" },
            contentLocation: { "@type": "Place", name: project.location },
            image: photos.map(photo => ({
                "@type": "ImageObject",
                contentUrl: new URL(photo.url, siteConfig.url).href,
                caption: photo.alt || project.title + " in " + project.location,
            })),
        },
    };

    return (
        <main className="bg-white">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(schema) }} />
            <Section className="pt-32">
                <Container>
                    <nav aria-label="Breadcrumb" className="mb-10 flex flex-wrap gap-3 text-sm text-black/60">
                        {trail.map(item => (
                            <Link key={item.href} href={item.href} className="hover:underline">
                                {item.name} <span aria-hidden="true">/</span>
                            </Link>
                        ))}
                        <span aria-current="page">{project.title}</span>
                    </nav>
                    <FeaturedProjectCard project={project} detail priority />
                    {area && (
                        <Link className="mt-8 inline-block underline underline-offset-4" href={area.canonicalPath}>
                            Profile lighting installation in {area.name}
                        </Link>
                    )}
                </Container>
            </Section>
        </main>
    );
}
