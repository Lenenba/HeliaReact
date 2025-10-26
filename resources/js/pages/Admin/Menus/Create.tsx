import { useForm, Link, router } from "@inertiajs/react";
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Menu',
        href: '/admin/menus',
    },
];
export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        name: "",
        slug: "",
        description: "",
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post("/admin/menus");
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create menu" />
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-xl font-semibold">Create Menu</h1>
                <Link href="/admin/menus" className="text-blue-600 hover:underline">Back</Link>
            </div>

            <form onSubmit={submit} className="bg-white border rounded p-4 space-y-3 max-w-xl">
                <div>
                    <label className="block text-sm font-medium">Name</label>
                    <input className="mt-1 w-full border rounded p-2"
                        value={data.name} onChange={e => setData('name', e.target.value)} />
                    {errors.name && <p className="text-sm text-red-600">{errors.name}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium">Slug</label>
                    <input className="mt-1 w-full border rounded p-2"
                        value={data.slug} onChange={e => setData('slug', e.target.value)} />
                    {errors.slug && <p className="text-sm text-red-600">{errors.slug}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium">Description</label>
                    <textarea className="mt-1 w-full border rounded p-2"
                        value={data.description} onChange={e => setData('description', e.target.value)} />
                    {errors.description && <p className="text-sm text-red-600">{errors.description}</p>}
                </div>

                <button disabled={processing} className="px-3 py-2 bg-blue-600 text-white rounded">
                    {processing ? "Saving..." : "Save"}
                </button>
            </form>
        </AppLayout>
    );
}
