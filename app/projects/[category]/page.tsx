import type { Metadata } from "next";
import { notFound } from "next/navigation";

import Container from "@/components/ui/Container";
import Reveal from "@/components/ui/Reveal";
import Section from "@/components/ui/Section";
import SectionLabel from "@/components/ui/SectionLabel";
import SplitReveal from "@/components/ui/Splitreveal";
import CustomButton from "@/components/CustomButton";
import FeaturedProjectCard from "@/components/FeaturedProjectCard";

import { getCategoryBySlug } from "@/action/category/queries";
import { getPublishedProjectsByCategory } from "@/action/project/queries";
import { siteConfig } from "@/constants/site";

interface CategoryPageProps {
    params: Promise<{ category: string }>;
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
    const { category: slug } = await params;
    const category = await getCategoryBySlug(slug);
    if (!category) return { title: "Page Not Found" };

    const url = `${siteConfig.url}/projects/${category.slug}`;
    return {
        title: `${category.name} Projects`,
        description: category.description ?? `Explore published ${category.name} profile lighting projects.`,
        alternates: { canonical: url },
        openGraph: {
            title: `${category.name} Projects`,
            description: category.description ?? `Explore published ${category.name} profile lighting projects.`,
            url,
            siteName: siteConfig.name,
            locale: "en_IN",
            type: "website",
            images: category.coverImage ? [{ url: category.coverImage, alt: category.name }] : undefined,
        },
    };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
    const { category: slug } = await params;
    const category = await getCategoryBySlug(slug);
    if (!category) notFound();

    const projects = await getPublishedProjectsByCategory(category.id);

    return (
        <main className="bg-white">
            <Section className="bg-neutral-950">
                <div className="mx-auto w-full max-w-screen-2xl px-5 text-white/50 sm:px-6 md:px-8 lg:px-10 xl:px-12">
                    <Reveal variant="fade"><SectionLabel className="text-white/50">{category.name}</SectionLabel></Reveal>
                    <div className="mt-8 border-t border-white/10 pt-8">
                        <SplitReveal
                            as="h1"
                            split="words"
                            stagger={0.03}
                            duration={0.75}
                            className="max-w-5xl text-5xl font-medium leading-none tracking-[-0.04em] text-white md:text-6xl lg:text-[5.5rem]"
                            text={`${category.name} lighting projects`}
                        />
                        {category.description && (
                            <Reveal variant="blur" delay={0.15}>
                                <p className="mt-8 max-w-2xl text-lg leading-relaxed text-white/50">{category.description}</p>
                            </Reveal>
                        )}
                    </div>
                </div>
            </Section>

            <Section className="pt-0">
                <Container>
                    {projects.length === 0 ? (
                        <Reveal variant="fade">
                            <p className="py-20 text-center text-lg text-black/50">No published projects are available in this category yet.</p>
                        </Reveal>
                    ) : (
                        <div className="space-y-10">
                            {projects.map((project, index) => (
                                <FeaturedProjectCard
                                    key={project.id}
                                    project={project}
                                    priority={index === 0}
                                    reverse={index % 2 === 1}
                                />
                            ))}
                        </div>
                    )}
                </Container>
            </Section>

            <Section className="pt-8">
                <Container>
                    <div className="rounded-[32px] bg-[#111111] px-8 py-20 text-center text-white md:px-16">
                        <Reveal variant="fade"><SectionLabel className="justify-center text-white/50">Let&apos;s Build Together</SectionLabel></Reveal>
                        <SplitReveal
                            as="h2"
                            split="words"
                            stagger={0.03}
                            duration={0.75}
                            className="mx-auto mt-8 max-w-4xl text-4xl font-medium leading-none tracking-[-0.04em] md:text-5xl"
                            text="Ready to transform your space with architectural profile lighting?"
                        />
                        <Reveal variant="fade" delay={0.25}><div className="mt-12 flex justify-center"><CustomButton label="Get Free Consultation" href={siteConfig.whatsapp} variant="solid" /></div></Reveal>
                    </div>
                </Container>
            </Section>
        </main>
    );
}
