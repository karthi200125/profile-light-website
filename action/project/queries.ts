import { connection } from "next/server";

import { prisma } from "@/lib/prisma";

export async function getProjects() {
    return prisma.project.findMany({
        include: { galleryImages: { orderBy: { displayOrder: "asc" } } },
        orderBy: [
            {
                displayOrder: "asc",
            },
            {
                createdAt: "desc",
            },
        ],
    });
}

export async function getPublishedProjects() {
    return prisma.project.findMany({
        where: {
            isPublished: true,
        },
        include: { galleryImages: { orderBy: { displayOrder: "asc" } } },
        orderBy: [
            {
                displayOrder: "asc",
            },
            {
                createdAt: "desc",
            },
        ],
    });
}

export async function getFeaturedProjects() {
    await connection();
    const selected = await prisma.$queryRaw<{ id: string }[]>`
        SELECT "id" FROM "Project" WHERE "isPublished" = true ORDER BY random() LIMIT 3
    `;
    if (!selected.length) return [];

    return prisma.project.findMany({
        where: { isPublished: true, id: { in: selected.map(({ id }) => id) } },
        include: { galleryImages: { orderBy: { displayOrder: "asc" } } },
        orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
    });
}


export async function getProject(
    id: string
) {
    return prisma.project.findUnique({
        where: {
            id,
        },
    });
}

export async function getPublishedProjectsByCategory(categoryId: string) {
    return prisma.project.findMany({
        where: { isPublished: true, categoryId },
        include: { galleryImages: { orderBy: { displayOrder: "asc" } } },
        orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
    });
}

export async function getProjectBySlug(slug: string) {
    return prisma.project.findFirst({
        where: { slug, isPublished: true },
        include: {
            category: { select: { name: true, slug: true, isActive: true } },
            galleryImages: { orderBy: { displayOrder: "asc" } },
        },
    });
}
