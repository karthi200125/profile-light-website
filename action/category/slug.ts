import { prisma } from "@/lib/prisma";

export function slugifyCategoryName(text: string) {
    return text.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

export async function generateCategorySlug(name: string) {
    const base = slugifyCategoryName(name);
    if (!base) throw new Error("Category name must include letters or numbers.");

    let slug = base;
    let counter = 1;

    while (await prisma.category.findUnique({ where: { slug }, select: { id: true } })) {
        counter++;
        slug = `${base}-${counter}`;
    }

    return slug;
}
