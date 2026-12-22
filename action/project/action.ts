"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { Project } from "@prisma/client";

import { ProjectFormValues, ProjectSchema, } from "@/lib/validations/project";
import { generateProjectSlug } from "./slug";
import { deleteFromCloudinary } from "@/lib/upload/upload";

function refreshProjects() {
    revalidatePath("/admin");
    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath("/sitemap.xml");
    revalidatePath("/projects/work/[slug]", "page");
    revalidatePath("/projects/[category]", "page");
}

export interface ProjectActionResult {
    success: boolean;
    message: string;
    data?: Project;
}

export async function createProject(values: ProjectFormValues): Promise<ProjectActionResult> {
    try {
        const validated = ProjectSchema.parse(values);
        const category = await prisma.category.findUnique({ where: { id: validated.categoryId } });
        if (!category?.isActive) return { success: false, message: "Please select a valid category." };
        const slug = await generateProjectSlug(validated.title);
        const project = await prisma.project.create({
            data: {
                title: validated.title,
                slug,

                description: validated.description,
                location: validated.location,
                type: validated.type,
                designFocus: validated.designFocus,
                beforeImage: validated.beforeImage,
                beforeImageId: validated.beforeImageId,
                afterImage: validated.afterImage,
                afterImageId: validated.afterImageId,
                featured: validated.featured,
                displayOrder: validated.displayOrder,
                isPublished: validated.isPublished,
                categoryId: validated.categoryId,
                galleryImages: {
                    create: validated.galleryImages.map((image, index) => ({
                        url: image.url,
                        publicId: image.publicId,
                        displayOrder: index,
                    })),
                },
            },
        });

        refreshProjects();

        return {
            success: true,
            message:
                "Project created successfully.",
            data: project,
        };
    } catch (error) {
        console.error(
            "[CREATE_PROJECT]",
            error
        );

        return {
            success: false,
            message:
                error instanceof Error
                    ? error.message
                    : "Unable to create project.",
        };
    }
}


export async function updateProject(
    id: string,
    values: ProjectFormValues
): Promise<ProjectActionResult> {
    try {
        const validated = ProjectSchema.parse(values);
        const existingProject = await prisma.project.findUnique({
            where: {
                id,
            },
            include: { galleryImages: true },
        });

        if (!existingProject) {
            return {
                success: false,
                message: "Project not found.",
            };
        }

        const category = await prisma.category.findUnique({ where: { id: validated.categoryId } });
        if (!category || (!category.isActive && existingProject.categoryId !== category.id)) return { success: false, message: "Please select a valid category." };

        const project = await prisma.project.update({
            where: {
                id,
            },
            data: {
                title: validated.title,
                description:validated.description,
                location:validated.location,
                type:validated.type,
                designFocus:validated.designFocus,
                beforeImage:validated.beforeImage,
                beforeImageId:validated.beforeImageId,
                afterImage:validated.afterImage,
                afterImageId:validated.afterImageId,
                featured:validated.featured,
                displayOrder:validated.displayOrder,
                isPublished:validated.isPublished,
                categoryId: validated.categoryId,
                galleryImages: {
                    deleteMany: {},
                    create: validated.galleryImages.map((image, displayOrder) => ({
                        ...image,
                        displayOrder,
                    })),
                },
            },
        });

        const retainedIds = new Set(validated.galleryImages.map((image) => image.publicId));
        const removedImages = existingProject.galleryImages.filter((image) => !retainedIds.has(image.publicId));
        for (const image of removedImages) {
            await deleteFromCloudinary(image.publicId).catch(() => undefined);
        }

        refreshProjects();

        return {
            success: true,
            message: "Project updated successfully.",
            data: project,
        };
    } catch (error) {
        console.error(
            "[UPDATE_PROJECT]",
            error
        );

        return {
            success: false,
            message:
                error instanceof Error
                    ? error.message
                    : "Unable to update project.",
        };
    }
}

export async function deleteProject(
    id: string
): Promise<ProjectActionResult> {
    try {
        const project = await prisma.project.delete({
            where: { id },
            include: { galleryImages: true },
        });

        for (const publicId of [project.beforeImageId, project.afterImageId, ...project.galleryImages.map(image => image.publicId)]) {
            if (publicId) await deleteFromCloudinary(publicId).catch(error => console.error("[DELETE_IMAGE]", error));
        }

        refreshProjects();

        return {
            success: true,
            message:
                "Project deleted successfully.",
        };
    } catch (error) {
        console.error(
            "[DELETE_PROJECT]",
            error
        );

        return {
            success: false,
            message:
                error instanceof Error
                    ? error.message
                    : "Unable to delete project.",
        };
    }
}