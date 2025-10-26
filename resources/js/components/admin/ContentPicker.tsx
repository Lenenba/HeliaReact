import { useEffect, useState } from "react";

type ContentItem = { id: number; title: string; slug: string; type: 'page' | 'post' };

export default function ContentPicker({
    value,
    onChange,
}: {
    value?: { type: 'page' | 'post'; id: number | null; title?: string; slug?: string } | null;
    onChange: (v: { type: 'page' | 'post'; id: number; title: string; slug: string } | null) => void;
}) {
    const [type, setType] = useState<'page' | 'post'>(value?.type ?? 'page');
    const [q, setQ] = useState('');
    const [results, setResults] = useState<ContentItem[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!q) { setResults([]); return; }
        let abort = false;
        setLoading(true);
        fetch(`/admin/contents/lookup?type=${type}&q=${encodeURIComponent(q)}`, { headers: { 'X-Requested-With': 'XMLHttpRequest' } })
            .then(r => r.json()).then(json => {
                if (!abort) setResults(json.data ?? []);
            }).finally(() => !abort && setLoading(false));
        return () => { abort = true; };
    }, [q, type]);

    return (
        <div className="border rounded p-3 space-y-2">
            <div className="flex gap-2">
                <select className="border rounded p-2" value={type} onChange={e => setType(e.target.value as any)}>
                    <option value="page">page</option>
                    <option value="post">post</option>
                </select>
                <input
                    className="border rounded p-2 flex-1"
                    placeholder={`Rechercher un ${type}...`}
                    value={q}
                    onChange={e => setQ(e.target.value)}
                />
            </div>

            {loading && <div className="text-sm text-gray-500">Chargement…</div>}

            {!!results.length && (
                <ul className="max-h-48 overflow-auto border rounded">
                    {results.map(r => (
                        <li key={`${r.type}-${r.id}`} className="flex items-center justify-between px-3 py-2 border-b last:border-b-0">
                            <div>
                                <div className="font-medium">{r.title}</div>
                                <div className="text-xs text-gray-500">{r.type} · {r.slug}</div>
                            </div>
                            <button
                                type="button"
                                className="text-blue-600 hover:underline"
                                onClick={() => onChange({ type: r.type, id: r.id, title: r.title, slug: r.slug })}
                            >
                                Choisir
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            {value?.id ? (
                <div className="text-sm">
                    Sélectionné : <span className="font-medium">{value.title}</span> <span className="text-gray-500">({value.type} · {value.slug})</span>
                    <button type="button" className="ml-2 text-red-600 hover:underline" onClick={() => onChange(null)}>Retirer</button>
                </div>
            ) : (
                <div className="text-xs text-gray-500">Aucun contenu sélectionné.</div>
            )}
        </div>
    );
}
