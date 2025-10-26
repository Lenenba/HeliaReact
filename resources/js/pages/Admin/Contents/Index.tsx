import { Link, usePage, router, Head } from "@inertiajs/react";
import AppSidebarLayout from '@/layouts/app-layout'
import { type BreadcrumbItem } from "@/types";

type ContentItem = {
    id: number; type: string; title: string; slug: string; status: string; published_at: string | null; updated_at: string;
};
type Pagination<T> = { data: T[]; links: any[] };
type Props = { contents: Pagination<ContentItem>; filters: { type: string | null; status: string | null; q: string | null } };

const breadcrumbs: BreadcrumbItem[] = [
    { title: "Contents", href: "/admin/contents" },
];

export default function Index() {
    const { contents, filters } = usePage().props as Props;

    const setFilter = (key: string, val: string) => {
        const params = new URLSearchParams(window.location.search);
        val ? params.set(key, val) : params.delete(key);
        router.visit(`/admin/contents?${params.toString()}`, { preserveScroll: true });
    };

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Contents" />
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-xl font-semibold">Contents</h1>
                <Link href="/admin/contents/create" className="px-3 py-2 bg-blue-600 text-white rounded">Create</Link>
            </div>

            <div className="flex gap-3 mb-3">
                <select className="border rounded p-2" value={filters.type ?? ""} onChange={e => setFilter('type', e.target.value)}>
                    <option value="">All types</option>
                    <option value="post">post</option>
                    <option value="page">page</option>
                </select>
                <select className="border rounded p-2" value={filters.status ?? ""} onChange={e => setFilter('status', e.target.value)}>
                    <option value="">All status</option>
                    <option value="draft">draft</option>
                    <option value="scheduled">scheduled</option>
                    <option value="published">published</option>
                    <option value="archived">archived</option>
                </select>
                <input className="border rounded p-2 flex-1" placeholder="Search title/slug"
                    defaultValue={filters.q ?? ""} onKeyDown={(e) => { if (e.key === 'Enter') setFilter('q', (e.target as HTMLInputElement).value); }} />
            </div>

            <div className="bg-white border rounded overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="p-2 text-left">Type</th>
                            <th className="p-2 text-left">Title</th>
                            <th className="p-2 text-left">Slug</th>
                            <th className="p-2 text-left">Status</th>
                            <th className="p-2 text-left">Updated</th>
                            <th className="p-2"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {contents.data.map(c => (
                            <tr key={c.id} className="border-t">
                                <td className="p-2">{c.type}</td>
                                <td className="p-2">{c.title}</td>
                                <td className="p-2">{c.slug}</td>
                                <td className="p-2">{c.status}</td>
                                <td className="p-2">{new Date(c.updated_at).toLocaleString()}</td>
                                <td className="p-2 text-right">
                                    <Link href={`/admin/contents/${c.id}/edit`} className="text-blue-600 hover:underline">Edit</Link>
                                </td>
                            </tr>
                        ))}
                        {!contents.data.length && (
                            <tr><td className="p-3 text-gray-500" colSpan={6}>No content.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </AppSidebarLayout>
    );
}
