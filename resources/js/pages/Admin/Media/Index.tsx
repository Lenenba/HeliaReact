import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Link, useForm, usePage, router } from "@inertiajs/react";
import { Head } from '@inertiajs/react';
const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Media',
        href: '/admin/media',
    },
];

type MediaItem = {
    id: number; uuid: string; title: string | null; alt: string | null; type: string; mime: string;
    size: number; width: number | null; height: number | null; url: string; thumb_url: string; created_at: string;
};
type Pagination<T> = { data: T[]; links: any[] };
type Props = { media: Pagination<MediaItem>; filters: { type: string | null } };

export default function Index() {
    const { media, filters } = usePage().props as Props;

    // Upload form
    const { data, setData, post, processing, errors, reset } = useForm<{ file: File | null; title: string; alt: string; caption: string; is_public: boolean }>({
        file: null, title: "", alt: "", caption: "", is_public: true,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post("/admin/media", { forceFormData: true, onSuccess: () => reset('file', 'title', 'alt', 'caption') });
    };

    // Filter by type
    const changeType = (t: string) => {
        const params = new URLSearchParams(window.location.search);
        if (t) params.set('type', t); else params.delete('type');
        router.visit(`/admin/media?${params.toString()}`, { preserveScroll: true });
    };

    const destroyItem = (id: number) => {
        if (!confirm("Delete this media?")) return;
        router.delete(`/admin/media/${id}`, { preserveScroll: true });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Media" />
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-xl font-semibold">Media</h1>
            </div>

            {/* Upload */}
            <form onSubmit={submit} className="bg-white border rounded p-4 mb-6 grid md:grid-cols-4 gap-3">
                <div className="md:col-span-2">
                    <label className="block text-sm font-medium">File</label>
                    <input type="file" className="mt-1 w-full"
                        onChange={e => setData('file', e.currentTarget.files?.[0] ?? null)} />
                    {errors.file && <p className="text-sm text-red-600">{errors.file}</p>}
                </div>
                <div>
                    <label className="block text-sm font-medium">Title</label>
                    <input className="mt-1 w-full border rounded p-2"
                        value={data.title} onChange={e => setData('title', e.target.value)} />
                </div>
                <div>
                    <label className="block text-sm font-medium">Alt</label>
                    <input className="mt-1 w-full border rounded p-2"
                        value={data.alt} onChange={e => setData('alt', e.target.value)} />
                </div>
                <div className="md:col-span-2">
                    <label className="block text-sm font-medium">Caption</label>
                    <input className="mt-1 w-full border rounded p-2"
                        value={data.caption} onChange={e => setData('caption', e.target.value)} />
                </div>
                <div className="flex items-end gap-2">
                    <label className="inline-flex items-center gap-2">
                        <input type="checkbox" checked={data.is_public}
                            onChange={e => setData('is_public', e.target.checked)} />
                        Public
                    </label>
                </div>
                <div className="flex items-end">
                    <button disabled={processing || !data.file} className="px-3 py-2 bg-blue-600 text-white rounded">
                        {processing ? "Uploading..." : "Upload"}
                    </button>
                </div>
            </form>

            {/* Filters */}
            <div className="mb-3 flex items-center gap-3">
                <label className="text-sm text-gray-600">Type</label>
                <select className="border rounded p-2"
                    value={filters.type ?? ""}
                    onChange={e => changeType(e.target.value)}>
                    <option value="">All</option>
                    <option value="image">image</option>
                    <option value="video">video</option>
                    <option value="audio">audio</option>
                    <option value="document">document</option>
                    <option value="other">other</option>
                </select>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {media.data.map(m => (
                    <div key={m.id} className="border rounded overflow-hidden bg-white">
                        <Link href={`/admin/media/${m.id}`}>
                            <div className="aspect-square bg-gray-100">
                                <img src={m.thumb_url} alt={m.alt ?? m.title ?? ''} className="w-full h-full object-cover" />
                            </div>
                        </Link>
                        <div className="p-2 text-xs">
                            <div className="font-medium truncate">{m.title ?? m.original_name ?? `#${m.id}`}</div>
                            <div className="text-gray-500">{m.type} · {(m.size / 1024).toFixed(0)} KB</div>
                            <div className="mt-2 flex justify-between">
                                <a className="text-blue-600 hover:underline" href={m.url} target="_blank" rel="noopener noreferrer">Open</a>
                                <button onClick={() => destroyItem(m.id)} className="text-red-600">Delete</button>
                            </div>
                        </div>
                    </div>
                ))}
                {!media.data.length && (
                    <div className="text-gray-500">No media.</div>
                )}
            </div>
        </AppLayout>
    );
}
