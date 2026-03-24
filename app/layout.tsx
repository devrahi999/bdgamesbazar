import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
    title: 'Garena TopUp Center',
    description: 'Official Garena TopUp Center for Free Fire. Fast and secure diamond top-up with 100% secure payment.',
    keywords: ['Free Fire', 'Garena', 'Diamond Top-Up', 'Shells', 'Gaming'],
    icons: {
        icon: [{ url: '/favicon.ico', sizes: 'any' }],
        shortcut: '/favicon.ico',
        apple: '/favicon.ico',
    },
    openGraph: {
        title: 'Garena TopUp Center',
        description: 'Official Free Fire Diamond Top-Up Center',
        type: 'website',
    },
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" className="dark">
            <body className={inter.className}>
                {children}
            </body>
        </html>
    );
}
