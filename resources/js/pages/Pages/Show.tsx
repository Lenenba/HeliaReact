import SiteLayout from "@/layouts/SiteLayout";
type PageT = { id: number; title: string; slug: string; body?: string | null };

export default function PageShow({ page }: { page: PageT }) {
    return (
        <SiteLayout>
            <div className="container mx-auto p-4 max-w-3xl">
                <h1 className="text-3xl font-bold mb-4">{page.title}</h1>
                <article className="prose max-w-none">
                    {page.body || <em>No content.</em>}
                </article>
            </div>
        </SiteLayout>
    );
}
