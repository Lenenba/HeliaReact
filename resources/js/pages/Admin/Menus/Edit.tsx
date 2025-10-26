// resources/js/Pages/Admin/Menus/Edit.tsx
import { Head, Link, useForm, usePage, router } from "@inertiajs/react";
import AppLayout from "@/layouts/app-layout";
import { useMemo, useState } from "react";
import type { BreadcrumbItem } from "@/types";
import ContentPicker from "@/components/admin/ContentPicker";
import { route } from 'ziggy-js';
type Menu = {
    id: number;
    name: string;
    slug: string;
    description?: string | null;
    settings?: Record<string, any> | null;
};

type MenuItem = {
    id: number;
    menu_id: number;
    parent_id: number | null;
    title: string;
    url: string | null;
    route_name: string | null;
    route_params: Record<string, any> | null;
    is_active: boolean;
    order: number;
    path: string | null;
    depth: number;
    target?: "self" | "blank" | null;
    rel?: string | null;
    icon?: string | null;
    visibility?: string | null;
};

type PageProps = {
    menu: Menu;
    items: MenuItem[];
    can?: Record<string, boolean>;
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: "Menus", href: "/admin/menus" },
];

function LinkPreview({ item }: { item: MenuItem }) {
    const text = useMemo(() => {
        if (item.route_name) {
            const params =
                item.route_params && Object.keys(item.route_params).length
                    ? JSON.stringify(item.route_params)
                    : "{}";
            return `${item.route_name} ${params}`;
        }
        if (item.url) return item.url;
        return "—";
    }, [item.route_name, item.route_params, item.url]);

    return (
        <span className="text-xs text-gray-600 font-mono break-all">{text}</span>
    );
}

function ParentSelect({
    items,
    value,
    onChange,
    currentId,
}: {
    items: MenuItem[];
    value: number | "" | null;
    onChange: (v: number | "" | null) => void;
    currentId?: number;
}) {
    const options = useMemo(() => {
        const filtered = currentId
            ? items.filter((i) => i.id !== currentId) // empêcher de se choisir soi-même
            : items;
        return filtered.sort((a, b) => (a.path || "").localeCompare(b.path || ""));
    }, [items, currentId]);

    return (
        <select
            className="mt-1 w-full border rounded p-2"
            value={value ?? ""}
            onChange={(e) =>
                onChange(e.target.value === "" ? null : Number(e.target.value))
            }
        >
            <option value="">(Sans parent)</option>
            {options.map((i) => (
                <option key={i.id} value={i.id}>
                    {i.path ? "—".repeat(i.depth) + " " : ""}
                    {i.title}
                </option>
            ))}
        </select>
    );
}

export default function Edit() {
    const { menu, items } = usePage<PageProps>().props;

    // --------- Formulaire de création d’item ---------
    const createForm = useForm<{
        title: string;
        parent_id: number | null;
        order: number;
        is_active: boolean;
        // modes de lien
        link_mode: "custom_url" | "route" | "content";
        url: string | null;
        route_name: string | null;
        route_params: Record<string, any> | null;
        content_type: "" | "page" | "post";
        content_id: number | null;
        content_selected: any | null; // UI only
    }>({
        title: "",
        parent_id: null,
        order: 0,
        is_active: true,
        link_mode: "custom_url",
        url: "",
        route_name: "",
        route_params: {},
        content_type: "",
        content_id: null,
        content_selected: null,
    });

    const submitCreate = (e: React.FormEvent) => {
        e.preventDefault();
        createForm.post(route("admin.menus.items.store", { menu: menu.id }), {
            preserveScroll: true,
            onSuccess: () => {
                createForm.reset("title", "url", "route_name", "route_params", "content_type", "content_id", "content_selected");
            },
        });
    };

    // --------- Edition inline ---------
    const [editingId, setEditingId] = useState<number | null>(null);
    const editingItem = items.find((i) => i.id === editingId) || null;

    const editForm = useForm<{
        title: string;
        parent_id: number | null;
        order: number;
        is_active: boolean;
        link_mode: "custom_url" | "route" | "content";
        url: string | null;
        route_name: string | null;
        route_params: Record<string, any> | null;
        content_type: "" | "page" | "post";
        content_id: number | null;
        content_selected: any | null;
    }>({
        title: editingItem?.title ?? "",
        parent_id: editingItem?.parent_id ?? null,
        order: editingItem?.order ?? 0,
        is_active: editingItem?.is_active ?? true,
        link_mode: editingItem?.route_name
            ? "route"
            : editingItem?.url
                ? "custom_url"
                : "custom_url",
        url: editingItem?.url ?? "",
        route_name: editingItem?.route_name ?? "",
        route_params: editingItem?.route_params ?? {},
        content_type: "",
        content_id: null,
        content_selected: null,
    });

    const startEdit = (item: MenuItem) => {
        setEditingId(item.id);
        editForm.setData({
            title: item.title,
            parent_id: item.parent_id,
            order: item.order,
            is_active: item.is_active,
            link_mode: item.route_name ? "route" : item.url ? "custom_url" : "custom_url",
            url: item.url ?? "",
            route_name: item.route_name ?? "",
            route_params: item.route_params ?? {},
            content_type: "",
            content_id: null,
            content_selected: null,
        });
    };

    const cancelEdit = () => {
        setEditingId(null);
        editForm.reset();
    };

    const submitEdit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingId) return;
        editForm.put(
            route("admin.menus.items.update", { menu: menu.id, item: editingId }),
            {
                preserveScroll: true,
                onSuccess: () => setEditingId(null),
            }
        );
    };

    const destroyItem = (id: number) => {
        if (!confirm("Supprimer cet item ?")) return;
        router.delete(route("admin.menus.items.destroy", { menu: menu.id, item: id }), {
            preserveScroll: true,
        });
    };

    // --------- Mise à jour des méta du menu (nom/slug/desc) minimal ---------
    const metaForm = useForm<{ name: string; slug: string; description: string | null }>({
        name: menu.name,
        slug: menu.slug,
        description: menu.description ?? "",
    });

    const submitMeta = (e: React.FormEvent) => {
        e.preventDefault();
        metaForm.put(route("admin.menus.update", { menu: menu.id }), {
            preserveScroll: true,
        });
    };

    // --------- helpers UI ---------
    const sortedItems = useMemo(
        () => [...items].sort((a, b) => (a.path || "").localeCompare(b.path || "")),
        [items]
    );

    return (
        <AppLayout breadcrumbs={[...breadcrumbs, { title: menu.name, href: `/admin/menus/${menu.id}/edit` }]}>
            <Head title={`Menu: ${menu.name}`} />

            <div className="flex items-center justify-between mb-6">
                <h1 className="text-xl font-semibold">Menu: {menu.name}</h1>
                <div className="space-x-3">
                    <Link href="/admin/menus" className="text-blue-600 hover:underline">Retour</Link>
                    <button
                        className="px-3 py-2 border rounded"
                        onClick={() => {
                            if (confirm("Supprimer ce menu ?")) {
                                router.delete(route("admin.menus.destroy", { menu: menu.id }));
                            }
                        }}
                    >
                        Supprimer
                    </button>
                </div>
            </div>

            {/* Bloc méta menu */}
            <form onSubmit={submitMeta} className="bg-white border rounded p-4 mb-6 grid md:grid-cols-3 gap-4">
                <div>
                    <label className="block text-sm font-medium">Nom</label>
                    <input className="mt-1 w-full border rounded p-2" value={metaForm.data.name} onChange={e => metaForm.setData('name', e.target.value)} />
                    {metaForm.errors.name && <p className="text-sm text-red-600">{metaForm.errors.name}</p>}
                </div>
                <div>
                    <label className="block text-sm font-medium">Slug</label>
                    <input className="mt-1 w-full border rounded p-2" value={metaForm.data.slug} onChange={e => metaForm.setData('slug', e.target.value)} />
                    {metaForm.errors.slug && <p className="text-sm text-red-600">{metaForm.errors.slug}</p>}
                </div>
                <div>
                    <label className="block text-sm font-medium">Description</label>
                    <input className="mt-1 w-full border rounded p-2" value={metaForm.data.description ?? ''} onChange={e => metaForm.setData('description', e.target.value)} />
                    {metaForm.errors.description && <p className="text-sm text-red-600">{metaForm.errors.description}</p>}
                </div>
                <div className="md:col-span-3">
                    <button className="px-3 py-2 bg-blue-600 text-white rounded" disabled={metaForm.processing}>
                        {metaForm.processing ? "Enregistrement..." : "Enregistrer le menu"}
                    </button>
                </div>
            </form>

            <div className="grid md:grid-cols-2 gap-6">
                {/* Création d'un item */}
                <form onSubmit={submitCreate} className="bg-white border rounded p-4 space-y-3">
                    <h2 className="font-semibold">Ajouter un item</h2>

                    <div>
                        <label className="block text-sm font-medium">Titre</label>
                        <input
                            className="mt-1 w-full border rounded p-2"
                            value={createForm.data.title}
                            onChange={(e) => createForm.setData("title", e.target.value)}
                        />
                        {createForm.errors.title && (
                            <p className="text-sm text-red-600">{createForm.errors.title}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium">Parent</label>
                        <ParentSelect
                            items={items}
                            value={createForm.data.parent_id}
                            onChange={(v) => createForm.setData("parent_id", v)}
                        />
                        {createForm.errors.parent_id && (
                            <p className="text-sm text-red-600">{createForm.errors.parent_id}</p>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-sm font-medium">Ordre</label>
                            <input
                                type="number"
                                className="mt-1 w-full border rounded p-2"
                                value={createForm.data.order}
                                onChange={(e) => createForm.setData("order", Number(e.target.value))}
                            />
                        </div>
                        <label className="inline-flex items-center mt-7 gap-2">
                            <input
                                type="checkbox"
                                checked={createForm.data.is_active}
                                onChange={(e) => createForm.setData("is_active", e.target.checked)}
                            />
                            Actif
                        </label>
                    </div>

                    {/* Type de lien */}
                    <div>
                        <label className="block text-sm font-medium">Type de lien</label>
                        <select
                            className="mt-1 w-full border rounded p-2"
                            value={createForm.data.link_mode}
                            onChange={(e) =>
                                createForm.setData("link_mode", e.target.value as any)
                            }
                        >
                            <option value="custom_url">URL personnalisée</option>
                            <option value="route">Route nommée</option>
                            <option value="content">Contenu (interne)</option>
                        </select>
                    </div>

                    {/* URL (custom_url) */}
                    {createForm.data.link_mode === "custom_url" && (
                        <div>
                            <label className="block text-sm font-medium">URL</label>
                            <input
                                className="mt-1 w-full border rounded p-2"
                                value={createForm.data.url ?? ""}
                                onChange={(e) => createForm.setData("url", e.target.value)}
                            />
                            {createForm.errors.url && (
                                <p className="text-sm text-red-600">{createForm.errors.url}</p>
                            )}
                        </div>
                    )}

                    {/* Route (route) */}
                    {createForm.data.link_mode === "route" && (
                        <div className="grid md:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-sm font-medium">Route name</label>
                                <input
                                    className="mt-1 w-full border rounded p-2"
                                    value={createForm.data.route_name ?? ""}
                                    onChange={(e) =>
                                        createForm.setData("route_name", e.target.value)
                                    }
                                />
                                {createForm.errors.route_name && (
                                    <p className="text-sm text-red-600">
                                        {createForm.errors.route_name}
                                    </p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium">
                                    Route params (JSON)
                                </label>
                                <input
                                    className="mt-1 w-full border rounded p-2 font-mono"
                                    defaultValue={JSON.stringify(createForm.data.route_params ?? {})}
                                    onBlur={(e) => {
                                        try {
                                            const v = JSON.parse(e.target.value || "{}");
                                            createForm.setData("route_params", v);
                                        } catch {
                                            // ignore
                                        }
                                    }}
                                />
                                {createForm.errors.route_params && (
                                    <p className="text-sm text-red-600">
                                        {createForm.errors.route_params as any}
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Contenu (content) */}
                    {createForm.data.link_mode === "content" && (
                        <div>
                            <label className="block text-sm font-medium mb-1">
                                Choisir un contenu
                            </label>
                            <ContentPicker
                                value={createForm.data.content_selected}
                                onChange={(sel) => {
                                    createForm.setData("content_selected", sel);
                                    createForm.setData("content_type", (sel?.type ?? "") as any);
                                    createForm.setData("content_id", sel?.id ?? null);
                                }}
                            />
                            {(createForm.errors.content_type || createForm.errors.content_id) && (
                                <p className="text-sm text-red-600">
                                    {createForm.errors.content_type || createForm.errors.content_id}
                                </p>
                            )}
                        </div>
                    )}

                    <div>
                        <button
                            className="px-3 py-2 bg-blue-600 text-white rounded"
                            disabled={createForm.processing}
                        >
                            {createForm.processing ? "Ajout..." : "Ajouter l’item"}
                        </button>
                    </div>
                </form>

                {/* Liste des items + édition inline */}
                <div className="bg-white border rounded p-4">
                    <h2 className="font-semibold mb-3">Éléments du menu</h2>

                    <ul className="divide-y">
                        {sortedItems.map((item) => (
                            <li key={item.id} className="py-3">
                                {editingId === item.id ? (
                                    <form onSubmit={submitEdit} className="space-y-3">
                                        <div className="grid md:grid-cols-2 gap-3">
                                            <div>
                                                <label className="block text-sm font-medium">Titre</label>
                                                <input
                                                    className="mt-1 w-full border rounded p-2"
                                                    value={editForm.data.title}
                                                    onChange={(e) =>
                                                        editForm.setData("title", e.target.value)
                                                    }
                                                />
                                                {editForm.errors.title && (
                                                    <p className="text-sm text-red-600">
                                                        {editForm.errors.title}
                                                    </p>
                                                )}
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium">Parent</label>
                                                <ParentSelect
                                                    items={items}
                                                    value={editForm.data.parent_id}
                                                    onChange={(v) => editForm.setData("parent_id", v)}
                                                    currentId={item.id}
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <label className="block text-sm font-medium">Ordre</label>
                                                <input
                                                    type="number"
                                                    className="mt-1 w-full border rounded p-2"
                                                    value={editForm.data.order}
                                                    onChange={(e) =>
                                                        editForm.setData("order", Number(e.target.value))
                                                    }
                                                />
                                            </div>
                                            <label className="inline-flex items-center mt-7 gap-2">
                                                <input
                                                    type="checkbox"
                                                    checked={editForm.data.is_active}
                                                    onChange={(e) =>
                                                        editForm.setData("is_active", e.target.checked)
                                                    }
                                                />
                                                Actif
                                            </label>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium">
                                                Type de lien
                                            </label>
                                            <select
                                                className="mt-1 w-full border rounded p-2"
                                                value={editForm.data.link_mode}
                                                onChange={(e) =>
                                                    editForm.setData("link_mode", e.target.value as any)
                                                }
                                            >
                                                <option value="custom_url">URL personnalisée</option>
                                                <option value="route">Route nommée</option>
                                                <option value="content">Contenu (interne)</option>
                                            </select>
                                        </div>

                                        {editForm.data.link_mode === "custom_url" && (
                                            <div>
                                                <label className="block text-sm font-medium">URL</label>
                                                <input
                                                    className="mt-1 w-full border rounded p-2"
                                                    value={editForm.data.url ?? ""}
                                                    onChange={(e) =>
                                                        editForm.setData("url", e.target.value)
                                                    }
                                                />
                                                {editForm.errors.url && (
                                                    <p className="text-sm text-red-600">
                                                        {editForm.errors.url}
                                                    </p>
                                                )}
                                            </div>
                                        )}

                                        {editForm.data.link_mode === "route" && (
                                            <div className="grid md:grid-cols-2 gap-3">
                                                <div>
                                                    <label className="block text-sm font-medium">
                                                        Route name
                                                    </label>
                                                    <input
                                                        className="mt-1 w-full border rounded p-2"
                                                        value={editForm.data.route_name ?? ""}
                                                        onChange={(e) =>
                                                            editForm.setData("route_name", e.target.value)
                                                        }
                                                    />
                                                    {editForm.errors.route_name && (
                                                        <p className="text-sm text-red-600">
                                                            {editForm.errors.route_name}
                                                        </p>
                                                    )}
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium">
                                                        Route params (JSON)
                                                    </label>
                                                    <input
                                                        className="mt-1 w-full border rounded p-2 font-mono"
                                                        defaultValue={JSON.stringify(
                                                            editForm.data.route_params ?? {}
                                                        )}
                                                        onBlur={(e) => {
                                                            try {
                                                                const v = JSON.parse(e.target.value || "{}");
                                                                editForm.setData("route_params", v);
                                                            } catch { }
                                                        }}
                                                    />
                                                    {editForm.errors.route_params && (
                                                        <p className="text-sm text-red-600">
                                                            {editForm.errors.route_params as any}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                        {editForm.data.link_mode === "content" && (
                                            <div>
                                                <label className="block text-sm font-medium mb-1">
                                                    Choisir un contenu
                                                </label>
                                                <ContentPicker
                                                    value={editForm.data.content_selected}
                                                    onChange={(sel) => {
                                                        editForm.setData("content_selected", sel);
                                                        editForm.setData(
                                                            "content_type",
                                                            (sel?.type ?? "") as any
                                                        );
                                                        editForm.setData("content_id", sel?.id ?? null);
                                                    }}
                                                />
                                                {(editForm.errors.content_type ||
                                                    editForm.errors.content_id) && (
                                                        <p className="text-sm text-red-600">
                                                            {editForm.errors.content_type ||
                                                                editForm.errors.content_id}
                                                        </p>
                                                    )}
                                            </div>
                                        )}

                                        <div className="flex items-center gap-3">
                                            <button
                                                className="px-3 py-2 bg-blue-600 text-white rounded"
                                                disabled={editForm.processing}
                                            >
                                                {editForm.processing ? "Enregistrement..." : "Enregistrer"}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={cancelEdit}
                                                className="px-3 py-2 border rounded"
                                            >
                                                Annuler
                                            </button>
                                        </div>
                                    </form>
                                ) : (
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <div className="font-medium">
                                                {item.path ? "—".repeat(item.depth) + " " : ""}
                                                {item.title}
                                                {!item.is_active && (
                                                    <span className="ml-2 text-xs rounded bg-gray-100 px-2 py-0.5">
                                                        inactif
                                                    </span>
                                                )}
                                            </div>
                                            <LinkPreview item={item} />
                                        </div>
                                        <div className="shrink-0 space-x-2">
                                            <button
                                                className="px-2 py-1 text-sm border rounded"
                                                onClick={() => startEdit(item)}
                                            >
                                                Éditer
                                            </button>
                                            <button
                                                className="px-2 py-1 text-sm border rounded text-red-700"
                                                onClick={() => destroyItem(item.id)}
                                            >
                                                Supprimer
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </li>
                        ))}
                        {!sortedItems.length && (
                            <li className="py-6 text-gray-500 text-sm">Aucun item.</li>
                        )}
                    </ul>
                </div>
            </div>
        </AppLayout>
    );
}
