'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';

type FaqItem = {
    question: string;
    answer: string[];
};

const faqData: FaqItem[] = [
    {
        question: 'What is bdgamesbazar.com?',
        answer: [
            'bdgamesbazar.com is the official website that provides various payment channels to purchase in-game currency for a specific game. Your in-game currency can be used to purchase items inside that specific game.',
        ],
    },
    {
        question: 'How to perform transactions in bdgamesbazar.com?',
        answer: [
            'You need to login to bdgamesbazar.com first. A player has 2 methods of login:',
            '- Game Player ID',
            '- Social media account like Facebook, Twitter, VK and Gmail',
            '',
            'Once you have logged in, you can make a purchase using any available payment channel in bdgamesbazar.com',
        ],
    },
    {
        question: 'How to make payment in bdgamesbazar.com?',
        answer: [
            'You can pay for top ups with a wide variety of payment methods including credit and debit card, eWallets, Gift Cards and more. Select your top-up amount to find out which payment methods are available.',
        ],
    },
    {
        question: 'How to report any problems mid-transaction?',
        answer: [
            'If you encounter any problems, you can see your transaction history to check on the status of your transaction.',
            'If the transaction status is successful but you have not received your top-up, please kindly contact our customer service at',
            'https://help.garena.com',
        ],
    },
    {
        question: 'Can I file for a refund on the transaction that I did inside bdgamesbazar.com?',
        answer: [
            'Any transaction performed in bdgamesbazar.com is final and cannot be refunded in any form.',
            'This also includes transactions when the the user fills in the wrong player ID number or uses the wrong social media account when transacting in bdgamesbazar.com. Please make sure that you check the account before topping up.',
        ],
    },
    {
        question: "I encountered 'account not found' when logging in. How do I fix the issue?",
        answer: [
            'This error message means that our system cannot find any Player ID or social media platform that you use to login for a specific game.',
            '',
            'Normally, this occures when',
            '1. You input the wrong Player ID',
            '2. You use a wrong social media account',
            '',
            'If you need further help, please contact our customer service team',
        ],
    },
];

export default function FaqPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    const filteredFaqs = useMemo(() => {
        if (!searchQuery.trim()) return faqData;
        const query = searchQuery.toLowerCase();
        return faqData.filter(
            (faq) =>
                faq.question.toLowerCase().includes(query) ||
                faq.answer.some((line) => line.toLowerCase().includes(query))
        );
    }, [searchQuery]);

    const toggleFaq = (index: number) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    return (
        <div className="min-h-screen bg-white">
            {/* Header */}
            <div className="fixed top-0 left-0 right-0 bg-white border-b border-gray-200 shadow-sm z-50">
                <div className="mobile-container py-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Link href="/"><img src="/mgarenalogo.png" alt="Garena" className="h-6 md:hidden object-contain" /></Link>
                        <Link href="/"><img src="/pcgarenalogo.png" alt="Garena" className="h-6 hidden md:block object-contain" /></Link>
                        <div className="w-px h-4 bg-gray-300"></div>
                        <h1 className="hidden md:block text-sm font-medium text-gray-900">Official Top Up Center</h1>
                        <h1 className="md:hidden text-xs font-medium text-gray-900 leading-tight">Official Top Up<br />Center</h1>
                    </div>
                    <Link href="/">
                        <img src="/pp-icon.png" alt="Profile" className="w-8 h-8 rounded-full object-cover" />
                    </Link>
                </div>
            </div>

            {/* Hero Section */}
            <div className="bg-gradient-to-br from-red-700 via-red-600 to-red-900 pt-24 pb-12 px-4 relative overflow-hidden">
                <div className="max-w-3xl mx-auto relative z-10">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-1 bg-black/40 text-white px-4 py-2 rounded-full text-sm font-bold mb-6 hover:bg-black/60 transition-colors"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        Back
                    </Link>

                    <h1 className="text-3xl md:text-4xl font-bold text-white mb-8 text-center">
                        Frequently Asked Questions
                    </h1>

                    {/* Search Bar */}
                    <div className="relative max-w-xl mx-auto">
                        <svg
                            className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-red-400"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search"
                            className="w-full pl-12 pr-4 py-3 rounded-full bg-white text-black text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-white/50 shadow-lg"
                        />
                    </div>
                </div>
                {/* Decorative shapes */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 transform rotate-45 translate-x-32 -translate-y-32"></div>
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 transform rotate-45 -translate-x-24 translate-y-24"></div>
            </div>

            {/* FAQ Content */}
            <div className="max-w-3xl mx-auto px-4 py-8">
                {filteredFaqs.length === 0 && (
                    <div className="text-center text-gray-500 py-12">
                        <p className="text-lg">No results found for &quot;{searchQuery}&quot;</p>
                        <p className="text-sm mt-2">Try a different search term</p>
                    </div>
                )}

                {filteredFaqs.map((faq, index) => (
                    <div key={index} className="border-b border-gray-200">
                        <button
                            onClick={() => toggleFaq(index)}
                            className="w-full flex items-center justify-between py-6 text-left group"
                        >
                            <h3 className={`font-bold text-sm md:text-base pr-4 ${openIndex === index ? 'text-[#cc5500]' : 'text-black'}`}>
                                {faq.question}
                            </h3>
                            <svg
                                className={`w-5 h-5 text-gray-400 flex-shrink-0 transition-transform duration-200 ${openIndex === index ? 'rotate-180' : ''}`}
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                        </button>
                        <div
                            className={`overflow-hidden transition-all duration-300 ${openIndex === index ? 'max-h-96 pb-6' : 'max-h-0'}`}
                        >
                            <div className="text-black text-sm leading-relaxed space-y-1">
                                {faq.answer.map((line, i) => (
                                    <p key={i}>
                                        {line.startsWith('https://') ? (
                                            <a href={line} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline hover:text-blue-800">
                                                {line}
                                            </a>
                                        ) : (
                                            line || <br />
                                        )}
                                    </p>
                                ))}
                            </div>
                        </div>
                    </div>
                ))}

                {/* Bottom Help */}
                <div className="py-8 text-center text-sm text-gray-500">
                    Can&apos;t find your answer?{' '}
                    <a
                        href="https://ffsupportind.garena.com/hc/en-us"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-900 font-semibold underline hover:text-red-600"
                    >
                        Click Here
                    </a>{' '}
                    to create a ticket with our Customer Service team.
                </div>
            </div>

            {/* Footer */}
            <footer className="border-t border-gray-200 py-4 px-6">
                <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-2">
                    <p className="text-gray-500 text-xs">© Garena Online. All rights reserved.</p>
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

