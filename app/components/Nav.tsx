'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
    { href: '/', label: 'Overview' },
    { href: '/players', label: 'Players' },
    { href: '/teams', label: 'Teams' },
];

export default function Nav() {
    const pathname = usePathname();

    return (
        <nav className="site-nav">
            <div className="container">
                <Link href="/" className="nav-brand">
                    <span className="nav-mark">FA</span>
                    Pitch Analytics
                </Link>
                <div className="nav-links">
                    {links.map((link) => {
                        const active =
                            link.href === '/'
                                ? pathname === '/'
                                : pathname.startsWith(link.href);
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={active ? 'active' : undefined}
                            >
                                {link.label}
                            </Link>
                        );
                    })}
                </div>
            </div>
        </nav>
    );
}
