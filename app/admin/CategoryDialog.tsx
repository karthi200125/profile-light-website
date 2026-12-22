"use client";

import type { Category } from "@prisma/client";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import CategoryForm from "./CategoryForm";

interface CategoryDialogProps {
    category?: Category;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export default function CategoryDialog({ category, open, onOpenChange }: CategoryDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90dvh] max-w-2xl overflow-y-auto p-0">
                <DialogHeader className="border-b border-slate-100 px-6 py-5">
                    <DialogTitle className="text-lg font-semibold text-slate-900">
                        {category ? "Edit Category" : "Create Category"}
                    </DialogTitle>
                    <DialogDescription className="text-sm text-slate-500">
                        Manage project categories and their cover images.
                    </DialogDescription>
                </DialogHeader>
                <div className="px-6 py-6">
                    <CategoryForm category={category} onSuccess={() => onOpenChange(false)} onCancel={() => onOpenChange(false)} />
                </div>
            </DialogContent>
        </Dialog>
    );
}
