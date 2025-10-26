type MenuNode = {
    id: number;
    title: string;
    href: string;
    target?: 'self' | 'blank';
    rel?: string | null;
    children?: MenuNode[];
};

export default function Menu({ items }: { items: MenuNode[] }) {
    return (
        <nav>
            <ul className="flex gap-4">
                {items.map((n) => (
                    <MenuItem key={n.id} node={n} />
                ))}
            </ul>
        </nav>
    );
}

function MenuItem({ node }: { node: MenuNode }) {
    const hasChildren = node.children && node.children.length > 0;
    return (
        <li className="relative group">
            <a
                href={node.href}
                target={node.target === 'blank' ? '_blank' : undefined}
                rel={node.rel ?? (node.target === 'blank' ? 'noopener noreferrer' : undefined)}
                className="hover:underline"
            >
                {node.title}
            </a>
            {hasChildren && (
                <ul className="absolute hidden group-hover:block bg-white border rounded mt-2 p-2 min-w-40">
                    {node.children!.map((c) => (
                        <li key={c.id} className="py-1 px-2 hover:bg-gray-100 rounded">
                            <a
                                href={c.href}
                                target={c.target === 'blank' ? '_blank' : undefined}
                                rel={c.rel ?? (c.target === 'blank' ? 'noopener noreferrer' : undefined)}
                                className="block"
                            >
                                {c.title}
                            </a>
                            {c.children && c.children.length > 0 && (
                                <ul className="ml-3 mt-1 border-l pl-3">
                                    {c.children.map((g) => (
                                        <li key={g.id} className="py-1">
                                            <a
                                                href={g.href}
                                                target={g.target === 'blank' ? '_blank' : undefined}
                                                rel={g.rel ?? (g.target === 'blank' ? 'noopener noreferrer' : undefined)}
                                            >
                                                {g.title}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </li>
    );
}
