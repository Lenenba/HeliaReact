// resources/js/Pages/Home/Index.tsx
import { Head, Link, usePage } from "@inertiajs/react";
import SiteLayout from "@/layouts/SiteLayout";
import { dashboard, login, register } from "@/routes";
import type { SharedData } from "@/types";

export default function HomeIndex({ canRegister = true }: { canRegister?: boolean }) {
    const { auth } = usePage<SharedData>().props;

    return (
        <SiteLayout>
            <Head title="Accueil" />
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-semibold">Welcome</h1>
                    <p className="mt-2 text-gray-600">Menu minimaliste chargé via Inertia props.</p>
                </div>
            </div>

            {/* Contenu de démo */}
            <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded border p-4">
                    <h2 className="font-semibold mb-2">Blog</h2>
                    <p className="text-sm text-gray-600">Consulte les derniers posts publiés.</p>
                    <a href="/blog" className="mt-3 inline-block text-blue-600 hover:underline">Voir le blog →</a>
                </div>
                <div className="rounded border p-4">
                    <h2 className="font-semibold mb-2">Pages</h2>
                    <p className="text-sm text-gray-600">Les pages statiques créées via le module Content.</p>
                    <a href="/pages/about-us" className="mt-3 inline-block text-blue-600 hover:underline">Exemple: About →</a>
                </div>
            </div>
        </SiteLayout>
    );
}
