import { useEffect, useMemo, useState } from "react";

type Tag = { id: number; name: string; slug: string };

export default function TagSelect({
    value,
    onChange,
}: {
    value: Tag[]; // tags sélectionnés
    onChange: (tags: Tag[], newNames: string[]) => void; // second param = tags à créer
}) {
    const [q, setQ] = useState('');
    const [results, setResults] = useState<Tag[]>([]);
    const [loading, setLoading] = useState(false);
    const selectedIds = useMemo(() => new Set(value.map(t => t.id)), [value]);

    useEffect(() => {
        if (!q) { setResults([]); return; }
        let abort = false;
        setLoading(true);
        fetch(`/admin/tags/lookup?q=${encodeURIComponent(q)}`, { headers: { 'X-Requested-With': 'XMLHttpRequest' } })
            .then(r => r.json())
            .then(j => { if (!abort) setResults(j.data ?? []) })
            .finally(() => !abort && setLoading(false));
        return () => { abort = true; };
    }, [q]);

    const addExisting = (tag: Tag) => {
        if (selectedIds.has(tag.id)) return;
        onChange([...value, tag], []);
    };

    const createNew = () => {
        const name = q.trim();
        if (!name) return;
        // On ne POST pas ici : on remonte au parent via newNames
        onChange(value, [name]);
        setQ('');
        setResults([]);
    };

    const removeTag = (id: number) => {
        onChange(value.filter(t => t.id !== id), []);
    };

    return (
        <div className="space-y-2">
            <div className="flex gap-2">
                <input className="border rounded p-2 flex-1" placeholder="Rechercher un tag..."
                    value={q} onChange={e => setQ(e.target.value)} />
                <button type="button" onClick={createNew} className="border rounded px-3">
                    Créer « {q || '…'} »
                </button>
            </div>

            {loading && <div className="text-sm text-gray-500">Chargement…</div>}

            {!!results.length && (
                <ul className="border rounded max-h-48 overflow-auto">
                    {results.map(t => (
                        <li key={t.id} className="flex items-center justify-between px-3 py-2 border-b last:border-b-0">
                            <div>{t.name} <span className="text-xs text-gray-500">({t.slug})</span></div>
                            <button type="button" className="text-blue-600 hover:underline" onClick={() => addExisting(t)}>Ajouter</button>
                        </li>
                    ))}
                </ul>
            )}

            {/* Tags sélectionnés */}
            <div className="flex flex-wrap gap-2">
                {value.map(t => (
                    <span key={t.id} className="inline-flex items-center gap-1 rounded bg-gray-100 px-2 py-1 text-sm">
                        {t.name}
                        <button type="button" className="text-red-600" onClick={() => removeTag(t.id)}>×</button>
                    </span>
                ))}
                {!value.length && <span className="text-xs text-gray-500">Aucun tag.</span>}
            </div>
        </div>
    );
}
