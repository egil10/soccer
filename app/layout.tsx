import './globals.css';
import type { Metadata } from 'next';
import Nav from './components/Nav';

export const metadata: Metadata = {
    title: {
        default: 'Pitch Analytics',
        template: '%s · Pitch Analytics',
    },
    description:
        'Data-driven insights into Norwegian football — player impact, team dynamics, and advanced metrics.',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body>
                <Nav />
                <main>{children}</main>
                <footer className="site-footer">
                    <div className="container">
                        <p>Pitch Analytics · Norwegian football data · 2024 season</p>
                        <p>Team Impact · +/− per 90 · Z-scores</p>
                    </div>
                </footer>
            </body>
        </html>
    );
}
