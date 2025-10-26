import SiteLayout from "@/layouts/SiteLayout";
type Post = {
    id: number; title: string; slug: string; body?: string | null;
    published_at?: string | null; meta?: any;
};

export default function BlogShow({ post }: { post: Post }) {
    return (
        <SiteLayout meta={post.meta}>
            <div className="container mx-auto p-4 max-w-3xl">
                <h1 className="text-3xl font-bold mb-4">{post.title}</h1>
                {post.published_at && <p className="text-sm text-gray-500 mb-6">
                    {new Date(post.published_at).toLocaleString()}
                </p>}
                <article className="prose max-w-none">
                    {post.body || <em>No content.</em>}
                </article>
            </div>
        </SiteLayout>
    );
}
