import './globals.css'
import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
    title: 'Football Analytics',
    description: 'Data-driven insights into player performance and team dynamics',
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="en">
            <body>
                {/* Navigation - Simple, text-based, minimal */}
                <nav>
                    <div className="container">
                        <Link href="/" style={{ fontSize: '0.9375rem', fontWeight: '600', color: 'var(--color-text)' }}>
                            Football Analytics
                        </Link>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <Link href="/players">
                                Players
                            </Link>
                            <Link href="/teams">
                                Teams
                            </Link>
                        </div>
                    </div>
                </nav>

                {/* Main content */}
                <main>{children}</main>

                {/* Footer - Minimal */}
                <footer>
                    <div className="container">
                        <p>
                            Football Analytics · Norwegian Football Data · 2024
                        </p>
                    </div>
                </footer>
            </body>
        </html>
    )
}
