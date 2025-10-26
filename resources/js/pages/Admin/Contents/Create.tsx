import { Head, Link, useForm, usePage, router } from "@inertiajs/react";
import AppSidebarLayout from "@/layouts/app-layout";
import { type BreadcrumbItem } from "@/types";
import { useEffect, useState } from "react";

/** MediaPicker (lookup + upload minimal) */
type MediaLookupItem = {
    id: number; title: string | null; url: string;
    thumb_url?: string | null; preview_url?: string | null;
    type: string; mime: string; width?: number | null; height?: number | null;
};

function MediaPicker({
    multiple = false,
    value,
    onChange,
    allowUpload = true,
}: {
    multiple?: boolean;
    value: number[];
    onChange: (ids: number[]) => void;
    allowUpload?: boolean;
}) {
    const [q, setQ] = useState('');
    const [items, setItems] = useState<MediaLookupItem[]>([]);
    const [loading, setLoading] = useState(false);

    const isSelected = (id: number) => value.includes(id);

    useEffect(() => {
        let abort = false;
        setLoading(true);
        const url = `/admin/media/lookup?type=image&q=${encodeURIComponent(q)}`;
        fetch(url, { headers: { 'X-Requested-With': 'XMLHttpRequest' } })
            .then(r => r.json()).then(j => { if (!abort) setItems(j.data ?? []); })
            .finally(() => !abort && setLoading(false));
        return () => { abort = true; };
    }, [q]);

    const toggle = (id: number) => {
        if (multiple) {
            onChange(isSelected(id) ? value.filter(v => v !== id) : [...value, id]);
        } else {
            onChange(isSelected(id) ? [] : [id]);
        }
    };

    const onUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const fd = new FormData();
        fd.append('file', file);
        const res = await fetch('/admin/media', { method: 'POST', body: fd, headers: { 'X-Requested-With': 'XMLHttpRequest' } });
        if (!res.ok) return;
        const json = await res.json();
        const id = json?.data?.id ?? json?.id;
        if (id) onChange(multiple ? [...value, id] : [id]);
        setQ(''); // rafraîchir la liste
    };

    return (
        <div className="space-y-2">
            <div className="flex items-center gap-2">
                <input className="border rounded p-2 flex-1" placeholder="Rechercher une image..." value={q} onChange={e => setQ(e.target.value)} />
                {allowUpload && (
                    <label className="border rounded px-3 cursor-pointer">
                        Upload
                        <input type="file" accept="image/*" className="hidden" onChange={onUpload} />
                    </label>
                )}
            </div>

            {loading && <div className="text-sm text-gray-500">Chargement…</div>}

            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {items.map(m => (
                    <button key={m.id} type="button" onClick={() => toggle(m.id)} className={`border rounded overflow-hidden ${isSelected(m.id) ? 'ring-2 ring-blue-500' : ''}`}>
                        <img src={m.thumb_url || m.preview_url || m.url} alt={m.title || ''} className="w-full h-24 object-cover" />
                    </button>
                ))}
            </div>

            {!!value.length && (
                <div className="text-sm text-gray-600">{value.length} sélectionné(s).</div>
            )}
        </div>
    );
}

type Defaults = { type: 'post' | 'page'; status: 'draft' | 'scheduled' | 'published' | 'archived' };

export default function Create() {
    const { defaults } = usePage().props as { defaults: Defaults };

    const breadcrumbs: BreadcrumbItem[] = [
        { title: "Contents", href: "/admin/contents" },
        { title: "Create", href: "/admin/contents/create" },
    ];

    const { data, setData, post, processing, errors } = useForm({
        type: defaults?.type ?? 'post',
        title: "",
        slug: "",
        status: (defaults?.status ?? 'draft') as 'draft' | 'scheduled' | 'published' | 'archived',
        published_at: "",
        excerpt: "",
        body: "",
        locale: "",
        meta: {} as any,

        // Media (FormRequest attend cover_media_id & gallery_media_ids)
        cover_media_id: null as number | null,
        gallery_media_ids: [] as number[],

        // Tags CSV
        tags: "",
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(`/admin/contents`, { preserveScroll: true });
    };

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Create Content" />
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-xl font-semibold">Create Content</h1>
                <div>
                    <Link href="/admin/contents" className="text-blue-600 hover:underline">Back</Link>
                </div>
            </div>

            <form onSubmit={submit} className="bg-white border rounded p-4 space-y-3 max-w-4xl">
                <div className="grid md:grid-cols-2 gap-3">
                    <div>
                        <label className="block text-sm font-medium">Type</label>
                        <select className="mt-1 w-full border rounded p-2"
                            value={data.type} onChange={e => setData('type', e.target.value as any)}>
                            <option value="post">post</option>
                            <option value="page">page</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Status</label>
                        <select className="mt-1 w-full border rounded p-2"
                            value={data.status} onChange={e => setData('status', e.target.value as any)}>
                            <option value="draft">draft</option>
                            <option value="scheduled">scheduled</option>
                            <option value="published">published</option>
                            <option value="archived">archived</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Published at</label>
                        <input type="datetime-local" className="mt-1 w-full border rounded p-2"
                            value={data.published_at ?? ""} onChange={e => setData('published_at', e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Locale</label>
                        <input className="mt-1 w-full border rounded p-2"
                            value={data.locale ?? ''} onChange={e => setData('locale', e.target.value)} />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium">Title</label>
                    <input className="mt-1 w-full border rounded p-2"
                        value={data.title} onChange={e => setData('title', e.target.value)} />
                    {errors.title && <p className="text-sm text-red-600">{errors.title}</p>}
                </div>
                <div>
                    <label className="block text-sm font-medium">Slug</label>
                    <input className="mt-1 w-full border rounded p-2"
                        value={data.slug} onChange={e => setData('slug', e.target.value)} />
                    {errors.slug && <p className="text-sm text-red-600">{errors.slug}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium">Excerpt</label>
                    <textarea className="mt-1 w-full border rounded p-2" rows={3}
                        value={data.excerpt ?? ''} onChange={e => setData('excerpt', e.target.value)} />
                </div>
                <div>
                    <label className="block text-sm font-medium">Body</label>
                    <textarea className="mt-1 w-full border rounded p-2" rows={8}
                        value={data.body ?? ''} onChange={e => setData('body', e.target.value)} />
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium mb-1">Cover image</label>
                        <MediaPicker
                            multiple={false}
                            value={data.cover_media_id ? [data.cover_media_id] : []}
                            onChange={(ids) => setData('cover_media_id', ids[0] ?? null)}
                        />
                        {errors['cover_media_id'] && <p className="text-sm text-red-600">{errors['cover_media_id'] as any}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Gallery (0..n)</label>
                        <MediaPicker
                            multiple
                            value={data.gallery_media_ids ?? []}
                            onChange={(ids) => setData('gallery_media_ids', ids)}
                        />
                        {errors['gallery_media_ids'] && <p className="text-sm text-red-600">{errors['gallery_media_ids'] as any}</p>}
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium">Tags (CSV)</label>
                    <input className="mt-1 w-full border rounded p-2"
                        placeholder="ex: laravel, react, tech"
                        value={data.tags}
                        onChange={e => setData('tags', e.target.value)}
                    />
                    {errors.tags && <p className="text-sm text-red-600">{errors.tags}</p>}
                </div>

                <button disabled={processing} className="px-3 py-2 bg-blue-600 text-white rounded">
                    {processing ? "Saving..." : "Save"}
                </button>
            </form>
        </AppSidebarLayout>
    );
}
