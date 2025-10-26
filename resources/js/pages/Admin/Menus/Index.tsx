import { Link, usePage } from "@inertiajs/react";
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';

type Menu = { id: number; name: string; slug: string; description?: string | null; created_at: string };
type Pagination<T> = { data: T[]; links: any[] };
const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
];

export default function Index() {
    const { menus } = usePage<{ menus: Pagination<Menu> }>().props;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-xl font-semibold">Menus</h1>
                <Link href="/admin/menus/create" className="px-3 py-2 bg-blue-600 text-white rounded">Create</Link>
            </div>

            <div className="bg-white border rounded">
                <table className="w-full text-sm">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="p-2 text-left">Name</th>
                            <th className="p-2 text-left">Slug</th>
                            <th className="p-2 text-left">Created</th>
                            <th className="p-2"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {menus.data.map(m => (
                            <tr key={m.id} className="border-t">
                                <td className="p-2">{m.name}</td>
                                <td className="p-2">{m.slug}</td>
                                <td className="p-2">{new Date(m.created_at).toLocaleString()}</td>
                                <td className="p-2 text-right">
                                    <Link href={`/admin/menus/${m.id}/edit`} className="text-blue-600 hover:underline mr-3">Edit</Link>
                                </td>
                            </tr>
                        ))}
                        {!menus.data.length && (
                            <tr><td className="p-3 text-gray-500" colSpan={4}>No menus yet.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </AppLayout>
    );
}
