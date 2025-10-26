// resources/js/layouts/SiteLayout.tsx
import { PropsWithChildren } from "react";
import { Link, usePage } from "@inertiajs/react";
import Menu from "@/components/Nav/Menu";
import { dashboard, login, register } from "@/routes";
import type { SharedData } from "@/types";

export default function SiteLayout({ children }: PropsWithChildren) {
    const { mainMenu, auth, canRegister } = usePage<SharedData & { mainMenu?: any; canRegister?: boolean }>().props;

    return (
        <div className="min-h-screen bg-white text-gray-900">
            <header className="border-b">
                <div className="container mx-auto p-4 flex items-center justify-between gap-4">
                    <div className="font-bold">MySite</div>

                    {/* Menu principal (issu du seeder) */}
                    <div className="flex-1 flex justify-center">
                        <Menu items={mainMenu || []} />
                    </div>

                    {/* Auth actions */}
                    <nav className="flex items-center gap-3">
                        {auth?.user ? (
                            <Link href={dashboard()} className="rounded border px-3 py-1.5 text-sm hover:bg-gray-50">
                                Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link href={login()} className="px-3 py-1.5 text-sm hover:underline">Log in</Link>
                                {(canRegister ?? true) && (
                                    <Link href={register()} className="rounded border px-3 py-1.5 text-sm hover:bg-gray-50">
                                        Register
                                    </Link>
                                )}
                            </>
                        )}
                    </nav>
                </div>
            </header>

            <main className="container mx-auto p-4">{children}</main>
        </div>
    );
}
