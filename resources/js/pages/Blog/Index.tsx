import SiteLayout from "@/layouts/SiteLayout";
type Post = { id: number; title: string; slug: string; excerpt?: string | null; published_at?: string | null };

export default function BlogIndex({ posts }: { posts: { data: Post[] } }) {
    return (
        <SiteLayout>
            <div className="container mx-auto p-4">
                <h1 className="text-2xl font-semibold mb-4">Blog</h1>
                <ul className="space-y-3">
                    {posts.data.map(p => (
                        <li key={p.id}>
                            <a className="text-blue-600 hover:underline" href={`/blog/${p.slug}`}>{p.title}</a>
                            {p.excerpt && <p className="text-gray-600 text-sm">{p.excerpt}</p>}
                        </li>
                    ))}
                    {!posts.data.length && <li className="text-gray-500">No posts.</li>}
                </ul>
            </div>
        </SiteLayout>
    );
}
