import { useEffect, useRef, useState } from "react";

type Media = {
    id: number; title: string | null; type: string; mime: string;
    thumb_url: string | null; preview_url: string | null; url: string;
    width?: number | null; height?: number | null;
};

export default function MediaPicker({
    multiple = false,
    value,
    onChange,
    allowUpload = true,
}: {
    multiple?: boolean;
    value: number[];               // ids sélectionnés
    onChange: (ids: number[]) => void;
    allowUpload?: boolean;
}) {
    const [q, setQ] = useState('');
    const [items, setItems] = useState<Media[]>([]);
    const [loading, setLoading] = useState(false);
    const fileRef = useRef<HTMLInputElement>(null);

    const isSelected = (id: number) => value.includes(id);

    useEffect(() => {
        let abort = false;
        setLoading(true);
        const url = `/admin/media/lookup?type=image&q=${encodeURIComponent(q)}`;
        fetch(url, { headers: { 'X-Requested-With': 'XMLHttpRequest' } })
            .then(r => r.json()).then(j => { if (!abort) setItems(j.data ?? []) })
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

    const upload = async (file: File) => {
        const fd = new FormData();
        fd.append('file', file);
        const res = await fetch('/admin/media', { method: 'POST', body: fd, headers: { 'X-Requested-With': 'XMLHttpRequest' } });
        if (!res.ok) return;
        const json = await res.json();
        const id = json?.data?.id ?? json?.id; // selon ta réponse
        if (id) onChange(multiple ? [...value, id] : [id]);
        setQ(''); // rafraichir
    };

    return (
        <div className="space-y-2">
            <div className="flex items-center gap-2">
                <input className="border rounded p-2 flex-1" placeholder="Rechercher une image..." value={q} onChange={e => setQ(e.target.value)} />
                {allowUpload && (
                    <>
                        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) upload(f); }} />
                        <button type="button" className="border rounded px-3" onClick={() => fileRef.current?.click()}>
                            Upload
                        </button>
                    </>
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

            {/* Résumé sélection */}
            {!!value.length && (
                <div className="text-sm text-gray-600">
                    {value.length} sélectionné(s).
                </div>
            )}
        </div>
    );
}
