import { useForm, usePage, router, Link } from "@inertiajs/react";
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Media',
        href: '/admin/media',
    },
];
type MediaShow = {
    id: number; uuid: string; title: string | null; alt: string | null; caption: string | null;
    type: string; mime: string; size: number; width: number | null; height: number | null;
    is_public: boolean; published_at: string | null;
    url: string; thumb_url: string; preview_url: string | null; webp_url: string | null;
    conversions: { name: string; path: string; mime: string | null; width: number | null; height: number | null }[];
};

export default function Show() {
    const { media } = usePage().props as { media: MediaShow };

    const { data, setData, put, processing, errors } = useForm({
        title: media.title ?? "",
        alt: media.alt ?? "",
        caption: media.caption ?? "",
        is_public: media.is_public ?? true,
        published_at: media.published_at ?? "",
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/admin/media/${media.id}`, { preserveScroll: true });
    };

    const destroyItem = () => {
        if (!confirm("Delete this media?")) return;
        router.delete(`/admin/media/${media.id}`);
    };

    const isImage = media.type === 'image';

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Media show" />
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-xl font-semibold">Media #{media.id}</h1>
                <div className="space-x-3">
                    <Link href="/admin/media" className="text-blue-600 hover:underline">Back</Link>
                    <button onClick={destroyItem} className="px-3 py-2 border rounded text-red-700">Delete</button>
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                {/* Preview */}
                <div className="bg-white border rounded p-3">
                    {isImage ? (
                        <img src={media.preview_url ?? media.url} alt={media.alt ?? ""} className="w-full h-auto" />
                    ) : (
                        <a href={media.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">
                            Open original file
                        </a>
                    )}
                    {isImage && media.webp_url && (
                        <div className="mt-2 text-xs text-gray-600">WebP ready</div>
                    )}
                    <div className="mt-3 text-sm text-gray-600">
                        <div>MIME: {media.mime}</div>
                        <div>Size: {(media.size / 1024).toFixed(0)} KB</div>
                        {media.width && media.height && <div>Dims: {media.width}×{media.height}</div>}
                    </div>
                </div>

                {/* Edit form */}
                <form onSubmit={submit} className="bg-white border rounded p-4 space-y-3">
                    <div>
                        <label className="block text-sm font-medium">Title</label>
                        <input className="mt-1 w-full border rounded p-2"
                            value={data.title} onChange={e => setData('title', e.target.value)} />
                        {errors.title && <p className="text-sm text-red-600">{errors.title}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Alt</label>
                        <input className="mt-1 w-full border rounded p-2"
                            value={data.alt} onChange={e => setData('alt', e.target.value)} />
                        {errors.alt && <p className="text-sm text-red-600">{errors.alt}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Caption</label>
                        <textarea className="mt-1 w-full border rounded p-2"
                            value={data.caption} onChange={e => setData('caption', e.target.value)} />
                        {errors.caption && <p className="text-sm text-red-600">{errors.caption}</p>}
                    </div>
                    <label className="inline-flex items-center gap-2">
                        <input type="checkbox" checked={data.is_public}
                            onChange={e => setData('is_public', e.target.checked)} />
                        Public
                    </label>

                    <button disabled={processing} className="px-3 py-2 bg-blue-600 text-white rounded">
                        {processing ? "Saving..." : "Save"}
                    </button>
                </form>
            </div>

            {/* Conversions list */}
            {media.conversions?.length > 0 && (
                <div className="mt-6 bg-white border rounded p-4">
                    <h2 className="font-semibold mb-2">Conversions</h2>
                    <ul className="text-sm">
                        {media.conversions.map(c => (
                            <li key={c.name} className="py-1">
                                <span className="font-mono">{c.name}</span>
                                {c.width && c.height ? ` — ${c.width}×${c.height}` : ''}
                                {c.mime ? ` — ${c.mime}` : ''}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </AppLayout>
    );
}
