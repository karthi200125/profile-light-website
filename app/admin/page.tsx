import { getProjects } from "@/action/project/queries";
import { getCategories } from "@/action/category/queries";
import AdminClient from "./AdminClient";

export const metadata = { robots: { index: false, follow: false }, alternates: { canonical: null } };

export const dynamic = "force-dynamic";

export default async function AdminPage() {
    const [projects, categories] = await Promise.all([getProjects(), getCategories()]);
    return <AdminClient projects={projects} categories={categories} />;
}
