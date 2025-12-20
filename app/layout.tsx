import './globals.css'
import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
    title: 'Football Analytics MVP',
    description: 'Advanced football statistics and player performance metrics',
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="en">
            <body>
                <nav className="border-b border-gray-200">
                    <div className="container mx-auto px-4 py-4">
                        <div className="flex items-center justify-between">
                            <Link href="/" className="text-xl font-bold text-gray-900 hover:opacity-70">
                                Football Analytics
                            </Link>
                            <div className="flex gap-6">
                                <Link href="/players" className="text-gray-600 hover:text-gray-900 transition-colors">
                                    Players
                                </Link>
                                <Link href="/teams" className="text-gray-600 hover:text-gray-900 transition-colors">
                                    Teams
                                </Link>
                            </div>
                        </div>
                    </div>
                </nav>
                <main>{children}</main>
                <footer className="border-t border-gray-200 mt-16">
                    <div className="container mx-auto px-4 py-8">
                        <p className="text-sm text-gray-500 text-center">
                            Football Analytics MVP · Data-driven insights · Built with Next.js
                        </p>
                    </div>
                </footer>
            </body>
        </html>
    )
}
