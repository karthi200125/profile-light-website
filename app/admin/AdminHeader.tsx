import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function AdminHeader({ onCreate }: { onCreate: () => void }) {
    return (
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-6">
            <div>
                <h1 className="text-3xl font-semibold tracking-tight text-neutral-900">Categories</h1>
                <p className="mt-2 text-sm text-neutral-500">
                    Create a category with a cover image, then add projects and photos to it.
                </p>
            </div>
            <Button className="gap-2" onClick={onCreate}>
                <Plus className="h-4 w-4" /> Create Category
            </Button>
        </header>
    );
}
