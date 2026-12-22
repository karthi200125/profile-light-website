"use client";

import type { Category } from "@prisma/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";

import { createCategory, updateCategory } from "@/action/category/action";
import { Button } from "@/components/ui/Button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import UploadField from "@/components/upload/UploadField";
import { CategoryFormValues, CategorySchema } from "@/lib/validations/category";

export default function CategoryForm({ category, onSuccess, onCancel }: {
    category?: Category;
    onSuccess?: () => void;
    onCancel?: () => void;
}) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const form = useForm<CategoryFormValues>({
        resolver: zodResolver(CategorySchema),
        defaultValues: {
            name: category?.name ?? "",
            description: category?.description ?? "",
            coverImage: category?.coverImage ?? "",
            coverImageId: category?.coverImageId ?? "",
            isActive: category?.isActive ?? true,
            displayOrder: category?.displayOrder ?? 0,
        },
        mode: "onSubmit",
    });

    const [coverImage, coverImageId] = useWatch({
        control: form.control,
        name: ["coverImage", "coverImageId"],
    });

    function onSubmit(values: CategoryFormValues) {
        startTransition(async () => {
            const result = category
                ? await updateCategory(category.id, values)
                : await createCategory(values);

            if (result.success) {
                router.refresh();
                onSuccess?.();
            } else {
                form.setError("root", { message: result.message });
            }
        });
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5" noValidate>
                {form.formState.errors.root && (
                    <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                        {form.formState.errors.root.message}
                    </div>
                )}

                <div className="grid gap-5 sm:grid-cols-2">
                    <FormField control={form.control} name="name" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Category Name <span className="text-red-400">*</span></FormLabel>
                            <FormControl><Input placeholder="TV Units" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                    <FormField control={form.control} name="displayOrder" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Display Order</FormLabel>
                            <FormControl>
                                <Input type="number" min={0} {...field} onChange={(event) => field.onChange(event.target.value === "" ? 0 : Number(event.target.value))} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                </div>

                <FormField control={form.control} name="description" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Description <span className="font-normal text-slate-400">(optional)</span></FormLabel>
                        <FormControl><Textarea rows={4} placeholder="Describe this category..." {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )} />

                <FormField control={form.control} name="isActive" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Status</FormLabel>
                        <Select value={field.value ? "true" : "false"} onChange={(value) => field.onChange(value === "true")} options={[{ label: "Active", value: "true" }, { label: "Inactive", value: "false" }]} />
                        <FormMessage />
                    </FormItem>
                )} />

                <div className="space-y-3">
                    <FormLabel>Cover Image <span className="text-red-400">*</span></FormLabel>
                    <UploadField
                        type="category-cover"
                        value={coverImage && coverImageId ? { url: coverImage, publicId: coverImageId } : null}
                        onChange={(image) => {
                            form.setValue("coverImage", image?.url ?? "", { shouldValidate: true, shouldDirty: true });
                            form.setValue("coverImageId", image?.publicId ?? "", { shouldValidate: true, shouldDirty: true });
                        }}
                    />
                    {form.formState.errors.coverImage && <p className="text-xs text-red-500">{form.formState.errors.coverImage.message}</p>}
                </div>

                <div className="flex justify-end gap-3 border-t border-slate-200 pt-5">
                    <Button type="button" variant="outline" onClick={onCancel} disabled={isPending}>Cancel</Button>
                    <Button type="submit" disabled={isPending}>{isPending ? "Saving..." : category ? "Update Category" : "Create Category"}</Button>
                </div>
            </form>
        </Form>
    );
}
