"use server";

import { revalidatePath } from "next/cache";
import { Category } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { CategoryFormValues, CategorySchema } from "@/lib/validations/category";
import { deleteFromCloudinary } from "@/lib/upload/upload";
import { generateCategorySlug } from "./slug";

export interface CategoryActionResult {
    success: boolean;
    message: string;
    data?: Category;
}

export async function createCategory(values: CategoryFormValues): Promise<CategoryActionResult> {
    try {
        const validated = CategorySchema.parse(values);
        const slug = await generateCategorySlug(validated.name);
        const category = await prisma.category.create({
            data: {
                name: validated.name,
                slug,
                description: validated.description || null,
                coverImage: validated.coverImage,
                coverImageId: validated.coverImageId,
                isActive: validated.isActive,
                displayOrder: validated.displayOrder,
            },
        });

        revalidatePath("/admin");
        revalidatePath("/");
        revalidatePath("/sitemap.xml");
        revalidatePath("/projects/work/[slug]", "page");
        return { success: true, message: "Category created successfully.", data: category };
    } catch (error) {
        return { success: false, message: error instanceof Error ? error.message : "Unable to create category." };
    }
}

export async function updateCategory(id: string, values: CategoryFormValues): Promise<CategoryActionResult> {
    try {
        const validated = CategorySchema.parse(values);
        const existing = await prisma.category.findUnique({ where: { id } });
        if (!existing) return { success: false, message: "Category not found." };

        const category = await prisma.category.update({
            where: { id },
            data: {
                name: validated.name,
                description: validated.description || null,
                coverImage: validated.coverImage,
                coverImageId: validated.coverImageId,
                isActive: validated.isActive,
                displayOrder: validated.displayOrder,
            },
        });

        if (existing.coverImageId && !existing.coverImage.startsWith("/") && existing.coverImageId !== validated.coverImageId) {
            await deleteFromCloudinary(existing.coverImageId).catch(() => undefined);
        }

        revalidatePath("/admin");
        revalidatePath("/");
        revalidatePath("/sitemap.xml");
        revalidatePath("/projects/work/[slug]", "page");
        revalidatePath(`/projects/${category.slug}`);
        return { success: true, message: "Category updated successfully.", data: category };
    } catch (error) {
        return { success: false, message: error instanceof Error ? error.message : "Unable to update category." };
    }
}

export async function deleteCategory(id: string): Promise<CategoryActionResult> {
    try {
        const category = await prisma.category.findUnique({ where: { id } });
        if (!category) return { success: false, message: "Category not found." };

        const projectCount = await prisma.project.count({ where: { categoryId: id } });
        if (projectCount > 0) {
            return { success: false, message: `Cannot delete this category because ${projectCount} project(s) are assigned to it.` };
        }

        await prisma.category.delete({ where: { id } });
        if (category.coverImageId && !category.coverImage.startsWith("/")) await deleteFromCloudinary(category.coverImageId).catch(() => undefined);

        revalidatePath("/admin");
        revalidatePath("/");
        revalidatePath("/sitemap.xml");
        revalidatePath("/projects/work/[slug]", "page");
        revalidatePath(`/projects/${category.slug}`);
        return { success: true, message: "Category deleted successfully." };
    } catch (error) {
        return { success: false, message: error instanceof Error ? error.message : "Unable to delete category." };
    }
}
