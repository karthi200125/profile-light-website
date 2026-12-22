import { z } from "zod/v3";

export const CategorySchema = z.object({
    name: z.string().trim().min(2).max(80),
    description: z.string().trim().max(1000).optional().or(z.literal("")),
    coverImage: z.union([z.string().url(), z.string().regex(/^\/service-card-[123]\.webp$/)], { message: "Choose a cover image." }),
    coverImageId: z.string().min(1, "Cover image ID is required."),
    isActive: z.boolean(),
    displayOrder: z.number().int().min(0).max(9999),
});

export type CategoryFormValues = z.infer<typeof CategorySchema>;
