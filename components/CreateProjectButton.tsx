"use client";

import { useState } from "react";
import type { Category } from "@prisma/client";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import ProjectDialog from "@/app/admin/ProjectDialog";

export default function CreateProjectButton({ category, categories }: { category: Category; categories: Category[] }) {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button aria-label={"Add project to " + category.name} onClick={() => setOpen(true)} className="gap-2">
                <Plus className="h-4 w-4" />
                Add Project
            </Button>

            <ProjectDialog initialCategory={category} categories={categories} open={open} onOpenChange={setOpen} />
        </>
    );
}