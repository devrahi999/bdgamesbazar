import Link from 'next/link';

export default function ResultLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen flex flex-col bg-white">
            {/* Header — same as main page */}
            <div className="bg-white border-b border-gray-200 shadow-sm">
                <div className="max-w-5xl mx-auto px-4 py-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        {/* Mobile Logo */}
                        <Link href="/"><img src="/mgarenalogo.png" alt="Garena" className="h-10 sm:h-12 md:hidden object-contain" /></Link>
                        {/* PC Logo */}
                        <Link href="/"><img src="/pcgarenalogo.png" alt="Garena" className="h-6 hidden md:block object-contain" /></Link>
                        <div className="w-px h-4 bg-gray-300" />
                        <h1 className="hidden md:block text-sm font-medium text-gray-900">Official Top Up Center</h1>
                        <h1 className="md:hidden text-xs font-medium text-gray-900 leading-tight">Official Top Up<br />Center</h1>
                    </div>
                    <Link href="/" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">
                        ← Back to Home
                    </Link>
                </div>
            </div>

            {/* Page content */}
            <div className="flex-1 flex flex-col">
                {children}
            </div>

            {/* Footer — same as main page */}
            <footer className="w-full bg-white border-t border-gray-100 mt-4">
                <div className="mx-auto flex w-full max-w-5xl flex-col items-center justify-between gap-y-4 px-4 py-6 md:flex-row md:py-8">
                    <div className="flex flex-col gap-2">
                        <span className="text-sm font-bold text-gray-500">© Garena Online. All rights reserved.</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                        <Link href="/faq" className="hover:text-gray-900">FAQ</Link>
                        <span>|</span>
                        <a href="https://ffsupportind.garena.com/hc/en-us" target="_blank" rel="noopener noreferrer" className="hover:text-gray-900">Help Center</a>
                        <span>|</span>
                        <a href="https://contentgarena-a.akamaihd.net/legal/tos/tos_en.html" target="_blank" rel="noopener noreferrer" className="hover:text-gray-900">Terms and Conditions</a>
                        <span>|</span>
                        <a href="https://contentgarena-a.akamaihd.net/legal/pp/pp_en.html" target="_blank" rel="noopener noreferrer" className="hover:text-gray-900">Privacy Policy</a>
                    </div>
                </div>
            </footer>
        </div>
    );
}
