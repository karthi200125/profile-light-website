import { prisma } from "@/lib/prisma";

export async function getCategories() {
    return prisma.category.findMany({
        orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    });
}

export async function getActiveCategories() {
    return prisma.category.findMany({
        where: { isActive: true },
        orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    });
}

export async function getCategoryBySlug(slug: string) {
    return prisma.category.findFirst({
        where: { slug, isActive: true },
    });
}
