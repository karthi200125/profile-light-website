"use client";

import { useMemo, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";

import CreateProjectButton from "@/components/CreateProjectButton";
import SearchProjects from "./SearchProjects";
import AdminHeader from "./AdminHeader";
import EmptyProjects from "./EmptyProjects";
import ProjectsTable from "./ProjectsTable";
import { Category, Project, ProjectImage } from "@prisma/client";
import { Button } from "@/components/ui/Button";
import CategoryDialog from "./CategoryDialog";
import { deleteCategory } from "@/action/category/action";

interface AdminClientProps {
    projects: (Project & { galleryImages: ProjectImage[] })[];
    categories: Category[];
}

export default function AdminClient({
    projects,
    categories,
}: AdminClientProps) {

    const [selectedId, setSelectedId] = useState("");
    const selected = categories.find(category => category.id === selectedId);
    const router = useRouter();
    const [search, setSearch] = useState("");
    const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | undefined>();
    const [categoryError, setCategoryError] = useState<string | null>(null);
    const [isCategoryPending, startCategoryTransition] = useTransition();

    const counts = useMemo(() => {
        const totals = new Map<string, number>();
        for (const { categoryId } of projects) {
            totals.set(categoryId, (totals.get(categoryId) ?? 0) + 1);
        }
        return totals;
    }, [projects]);

    const query = search.trim().toLowerCase();
    const filteredProjects = projects.filter(project =>
        (!selected || project.categoryId === selected.id) &&
        (project.title.toLowerCase().includes(query) || project.location.toLowerCase().includes(query))
    );

    function showProjects(id: string) {
        setSearch("");
        setSelectedId(id);
        document.getElementById("admin-projects")?.scrollIntoView();
    }

    return (
        <main className="min-h-screen bg-neutral-50 pt-10">

            <div className="mx-auto max-w-7xl px-6 py-10">

                <AdminHeader onCreate={() => {
                    setEditingCategory(undefined);
                    setCategoryDialogOpen(true);
                }} />

                <section className="mt-8">
                    {categoryError && (
                        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{categoryError}</div>
                    )}

                    {categories.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                            Create a category before adding projects.
                        </div>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {categories.map((category) => (
                                <article key={category.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm p-5">
                                    <div className="relative h-40 bg-slate-100">
                                        {category.coverImage && (
                                            <Image src={category.coverImage} alt={category.name} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover" />
                                        )}
                                    </div>
                                    <div className="flex items-start justify-between gap-4 p-4">
                                        <div>
                                            <h3 className="font-semibold text-slate-900">{category.name}</h3>
                                            <p className="mt-1 text-xs text-slate-500">/{category.slug} · {category.isActive ? "Active" : "Inactive"}</p>
                                        </div>
                                        <div className="flex gap-1">
                                            <Button type="button" variant="ghost" size="icon" aria-label={"Edit " + category.name} onClick={() => { setEditingCategory(category); setCategoryDialogOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                                            <Button type="button" variant="ghost" size="icon" aria-label={"Delete " + category.name} disabled={isCategoryPending} onClick={() => {
                                                setCategoryError(null);
                                                if (!window.confirm(`Delete category "${category.name}"?`)) return;
                                                startCategoryTransition(async () => {
                                                    const result = await deleteCategory(category.id);
                                                    if (result.success) router.refresh();
                                                    else setCategoryError(result.message);
                                                });
                                            }}><Trash2 className="h-4 w-4 text-red-500" /></Button>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 p-4">
                                        <Button variant="outline" onClick={() => showProjects(category.id)}>
                                            View projects ({counts.get(category.id) ?? 0})
                                        </Button>
                                        {category.isActive && (
                                            <CreateProjectButton category={category} categories={categories} />
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                    <CategoryDialog category={editingCategory} open={categoryDialogOpen} onOpenChange={setCategoryDialogOpen} />
                </section>

                <div id="admin-projects" className="mt-12 scroll-mt-28">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-3">
                            <h2 className="text-xl font-semibold text-neutral-900">
                                {selected ? selected.name + " projects" : "All projects"}
                            </h2>
                            {selected && <Button variant="outline" onClick={() => showProjects("")}>All projects</Button>}
                            {selected?.isActive && <CreateProjectButton category={selected} categories={categories} />}
                        </div>
                        <SearchProjects value={search} onChange={setSearch} />
                    </div>

                    {query && !filteredProjects.length ? (
                        <p className="text-sm text-slate-500">No projects match your search.</p>
                    ) : filteredProjects.length === 0 ? (
                        <EmptyProjects />
                    ) : (
                        <ProjectsTable
                            projects={filteredProjects}
                            categories={categories}
                        />
                    )}

                </div>

            </div>

        </main>
    );
}