/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useCallback, useEffect } from 'react';
import Link from 'next/link';

export default function Header({ onLogoutProp }: { onLogoutProp?: () => void }) {
    const [user, setUser] = useState<any>(null);
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

    useEffect(() => {
        try {
            const storedUser = localStorage.getItem('currentUser');
            if (storedUser) setUser(JSON.parse(storedUser));
        } catch {}

        const handleLogin = (e: any) => setUser(e.detail);
        window.addEventListener('user-login', handleLogin);
        return () => window.removeEventListener('user-login', handleLogin);
    }, []);

    const handleLogoutClick = useCallback(() => {
        setShowLogoutConfirm(true);
        setShowUserMenu(false);
    }, []);

    const performLogout = useCallback(() => {
        setUser(null);
        localStorage.removeItem('currentUser');
        setShowLogoutConfirm(false);
        if (onLogoutProp) onLogoutProp();
    }, [onLogoutProp]);

    return (
        <>
            {/* Fixed Header - Not scrollable */}
            <div className="fixed top-0 left-0 right-0 bg-white border-b border-gray-200 shadow-sm z-50">
                <div className="w-full max-w-5xl mx-auto px-3 lg:px-4 py-1.5 md:py-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        {/* Mobile Logo */}
                        <Link href="/"><img src="/mgarenalogo.png" alt="Garena" className="h-[46px] sm:h-[54px] md:hidden object-contain" /></Link>
                        {/* PC Logo */}
                        <Link href="/"><img src="/pcgarenalogo.png" alt="Garena" className="h-[28px] hidden md:block object-contain" /></Link>

                        {/* Vertical Divider */}
                        <div className="w-px h-5 bg-gray-300"></div>

                        {/* PC: single line */}
                        <h1 className="hidden md:block text-[15px] font-medium text-gray-900">Official Top Up Center</h1>
                        {/* Mobile: two lines */}
                        <h1 className="md:hidden text-[13px] font-medium text-gray-900 leading-tight">Official Top Up<br />Center</h1>
                    </div>
                    <div className="relative">
                        <button
                            onClick={() => setShowUserMenu(!showUserMenu)}
                            className="p-2 rounded-full hover:bg-gray-100"
                        >
                            {user ? (
                                <img src="/icon.png" alt="User" className="w-10 h-10 rounded-full object-cover" />
                            ) : (
                                <img src="/pp-icon.png" alt="Profile" className="w-10 h-10 rounded-full object-cover" />
                            )}
                        </button>

                        {/* Mobile Sidebar Menu Overlay */}
                        <div
                            className={`fixed inset-0 bg-black bg-opacity-50 z-[60] md:hidden ${showUserMenu ? 'block' : 'hidden'}`}
                            onClick={() => setShowUserMenu(false)}
                        >
                            <div
                                className={`fixed top-0 right-0 h-full w-full bg-white shadow-2xl z-[70] transform transition-transform duration-300 ease-in-out overflow-y-auto ${showUserMenu ? 'translate-x-0' : 'translate-x-full'}`}
                                onClick={(e) => e.stopPropagation()}
                            >
                                {user ? (
                                    <>
                                        {/* User Info Header with Close Button */}
                                        <div className="bg-gradient-to-r from-red-600 to-red-500 p-8 relative overflow-hidden">
                                            {/* Close Button */}
                                            <button
                                                onClick={() => setShowUserMenu(false)}
                                                className="absolute top-4 left-4 text-white hover:text-gray-200 transition-colors"
                                            >
                                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                </svg>
                                            </button>

                                            <div className="flex flex-col items-center mt-2 relative z-10">
                                                <div className="relative mb-3">
                                                    <img src="/icon.png" alt="User" className="w-20 h-20 rounded-full border-4 border-white object-cover shadow-md" />
                                                    <div className="absolute -top-2 -left-2 bg-red-600 rounded-full p-1 transform -rotate-12 border-2 border-white shadow-sm">
                                                        <span className="text-[10px] font-bold text-white px-1">HOT</span>
                                                    </div>
                                                </div>
                                                <div className="text-white font-bold text-xl tracking-wide">{user.username}</div>
                                            </div>

                                            {/* Decorative background shape */}
                                            <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 transform rotate-45 translate-x-12 -translate-y-12"></div>
                                        </div>

                                        {/* Menu Items */}
                                        <div className="p-4 bg-white">
                                            <a href="https://ffsupportind.garena.com/hc/en-us" target="_blank" rel="noopener noreferrer" className="w-full flex items-center gap-4 px-4 py-4 hover:bg-gray-50 rounded-lg text-left transition-colors mb-2 group">
                                                <svg className="w-6 h-6 text-gray-500 group-hover:text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                                <span className="text-gray-700 font-medium text-base">Help Center</span>
                                            </a>

                                            <div className="h-px bg-gray-100 my-2"></div>

                                            <button
                                                onClick={handleLogoutClick}
                                                className="w-full flex items-center gap-4 px-4 py-4 hover:bg-gray-50 rounded-lg text-left text-red-600 transition-colors group"
                                            >
                                                <svg className="w-6 h-6 group-hover:text-red-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                                </svg>
                                                <span className="font-medium text-base group-hover:text-red-700">Logout</span>
                                            </button>
                                        </div>
                                    </>
                                ) : (
                                    <div className="h-full flex flex-col bg-white">
                                        {/* Red Promo Panel with Image */}
                                        <div className="relative flex flex-col bg-[linear-gradient(225deg,#DA1C1C_20.56%,#8C1515_86.54%)] min-h-[280px]">
                                            {/* Close button on top-left */}
                                            <button
                                                onClick={() => setShowUserMenu(false)}
                                                className="absolute start-4 top-4 text-2xl text-white z-20 hover:opacity-70 transition-opacity"
                                                aria-label="Close"
                                            >
                                                <svg width="1em" height="1em" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="rotate-90 rtl:-rotate-90">
                                                    <path fillRule="evenodd" clipRule="evenodd" d="M17.1716 28.1716C18.7337 26.6095 21.2663 26.6095 22.8284 28.1716L40 45.3431L57.1716 28.1716C58.7337 26.6095 61.2663 26.6095 62.8284 28.1716C64.3905 29.7337 64.3905 32.2663 62.8284 33.8284L42.8284 53.8284C41.2663 55.3905 38.7337 55.3905 37.1716 53.8284L17.1716 33.8284C15.6095 32.2663 15.6095 29.7337 17.1716 28.1716Z" fill="currentColor" />
                                                </svg>
                                            </button>
                                            <img
                                                className="absolute inset-0 mx-auto mt-auto h-full w-full object-cover object-bottom mix-blend-overlay"
                                                src="https://assets.bdgamesbazar.com/gop/mshop/www/live/assets/general-1-d2664bcc.png"
                                                alt=""
                                            />
                                            <div className="relative z-10 flex flex-col gap-3 px-8 pt-16 pb-6 text-white">
                                                <div>
                                                    <p className="mb-2 text-xl font-bold">Be gaming tycoon without going broke</p>
                                                    <p className="text-sm text-red-100 leading-snug">You can get cheaper prices and additional discounts!</p>
                                                </div>
                                            </div>
                                        </div>
                                        {/* Login Info */}
                                        <div className="p-6 flex-1">
                                            <h3 className="text-xl font-bold text-gray-900 mb-1">Login</h3>
                                            <p className="text-sm text-gray-500 mb-5">Login to Garena Top Up Center</p>
                                            <div className="flex items-start gap-3 bg-gray-50 border border-gray-200 rounded-lg p-4">
                                                <svg className="w-5 h-5 text-red-500 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                                <p className="text-sm text-gray-600 leading-relaxed">
                                                    Enter your <span className="font-semibold text-gray-800">Free Fire Player ID</span> in the login box on the main page to continue your top-up.
                                                </p>
                                            </div>
                                        </div>
                                        {/* Help Center link */}
                                        <div className="border-t border-gray-100 p-4 flex justify-center">
                                            <a href="https://ffsupportind.garena.com/hc/en-us" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-gray-500 text-sm hover:text-gray-700">
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                                Help Center
                                            </a>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* PC Dropdown Menu (Hidden on Mobile) */}
                        {showUserMenu && (
                            <div className="hidden md:block absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-2xl border border-gray-200 z-50">
                                {user ? (
                                    <>
                                        <div className="bg-gradient-to-r from-red-500 to-red-600 p-6 rounded-t-xl">
                                            <div className="flex items-center gap-3">
                                                <img src="/icon.png" alt="User" className="w-12 h-12 rounded-full border-2 border-white" />
                                                <div className="text-white font-bold text-lg">{user.username}</div>
                                            </div>
                                        </div>
                                        <div className="p-2">
                                            <a href="https://ffsupportind.garena.com/hc/en-us" target="_blank" rel="noopener noreferrer" className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 rounded-lg text-left">
                                                <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                                <span className="text-gray-700">Help Center</span>
                                            </a>
                                            <button
                                                onClick={handleLogoutClick}
                                                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 rounded-lg text-left text-red-600"
                                            >
                                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                                </svg>
                                                <span>Logout</span>
                                            </button>
                                        </div>
                                    </>
                                ) : (
                                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100]" onClick={() => setShowUserMenu(false)}>
                                        <div
                                            className="bg-white rounded-xl shadow-2xl w-full mx-4 flex overflow-hidden relative"
                                            style={{ maxWidth: '550px', minHeight: '360px' }}
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            {/* Close button top-right */}
                                            <button onClick={() => setShowUserMenu(false)} className="absolute end-5 top-5 text-[#A0A0A0] z-20 hover:opacity-70 transition-opacity">
                                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <path fillRule="evenodd" clipRule="evenodd" d="M7.83644 6.56341C7.48497 6.21194 6.91512 6.21194 6.56365 6.56341C6.21218 6.91488 6.21218 7.48473 6.56365 7.8362L10.7273 11.9998L6.56366 16.1634C6.21218 16.5149 6.21218 17.0847 6.56366 17.4362C6.91513 17.7877 7.48498 17.7877 7.83645 17.4362L12 13.2726L16.1637 17.4362C16.5151 17.7877 17.085 17.7877 17.4364 17.4362C17.7879 17.0847 17.7879 16.5149 17.4364 16.1634L13.2728 11.9998L17.4364 7.8362C17.7879 7.48473 17.7879 6.91488 17.4364 6.56341C17.085 6.21194 16.5151 6.21194 16.1637 6.56341L12 10.727L7.83644 6.56341Z" fill="currentColor" />
                                                </svg>
                                            </button>

                                            {/* Left — Red promo panel with image */}
                                            <div className="relative hidden md:flex flex-col bg-[linear-gradient(225deg,#DA1C1C_20.56%,#8C1515_86.54%)] md:w-[350px] md:min-h-full overflow-hidden">
                                                <img
                                                    className="absolute inset-0 mx-auto mt-auto h-full w-full object-cover object-bottom mix-blend-overlay"
                                                    src="https://assets.bdgamesbazar.com/gop/mshop/www/live/assets/general-1-d2664bcc.png"
                                                    alt=""
                                                />
                                                <div className="relative z-10 flex flex-col gap-4 px-[45px] pt-20 text-white">
                                                    <div>
                                                        <p className="mb-3 text-xl font-bold">Be gaming tycoon without going broke</p>
                                                        <p className="text-sm leading-[22px] text-red-100">You can get cheaper prices and additional discounts!</p>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Right — Login panel */}
                                            <div className="flex-1 px-[55px] py-[48px] pb-[78px] flex flex-col gap-4">
                                                <div className="flex flex-1 flex-col md:justify-center">
                                                    <div className="mb-7 md:mb-6">
                                                        <div className="mb-2 text-xl font-bold text-gray-900">Login</div>
                                                        <div className="text-sm text-gray-500">Login to Garena Top Up Center</div>
                                                    </div>
                                                    <div className="flex items-start gap-3 bg-gray-50 border border-gray-200 rounded-lg p-4">
                                                        <svg className="w-5 h-5 text-red-500 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                        </svg>
                                                        <p className="text-sm text-gray-600 leading-relaxed">
                                                            Enter your <span className="font-semibold text-gray-800">Free Fire Player ID</span> in the Step 1 login box below, then click Login to top up your account.
                                                        </p>
                                                    </div>
                                                </div>
                                                <a href="https://ffsupportind.garena.com/hc/en-us" target="_blank" className="flex items-center justify-center gap-1.5 text-sm text-gray-400 hover:opacity-70 transition-opacity md:absolute md:inset-x-0 md:bottom-6">
                                                    <svg width="1em" height="1em" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-base">
                                                        <path d="M28 31.4287C27.9995 25.9848 32.4125 21.5713 37.8564 21.5713H42.1418C47.6027 21.5713 51.9992 26.0312 51.9989 31.4586C51.9987 35.1829 49.8974 38.6189 46.5502 40.2926L43.2814 41.9271C42.8459 42.1449 42.5708 42.5901 42.5708 43.0771V43.4284C42.5708 45.0853 41.2276 46.4284 39.5708 46.4284C37.9139 46.4284 36.5708 45.0853 36.5708 43.4284V43.0771C36.5708 40.3175 38.1298 37.7948 40.598 36.5606L43.8668 34.9261C45.1654 34.2768 45.9988 32.9281 45.9989 31.4582C45.999 29.3111 44.2553 27.5713 42.1418 27.5713H37.8564C35.7264 27.5713 33.9998 29.2981 34 31.4281C34.0002 33.085 32.6572 34.4282 31.0003 34.4284C29.3434 34.4286 28.0002 33.0856 28 31.4287Z" fill="currentColor" />
                                                        <path d="M43.5 54C43.5 56.2091 41.7091 58 39.5 58C37.2909 58 35.5 56.2091 35.5 54C35.5 51.7909 37.2909 50 39.5 50C41.7091 50 43.5 51.7909 43.5 54Z" fill="currentColor" />
                                                        <path fillRule="evenodd" clipRule="evenodd" d="M29.4418 74.4261C32.784 75.4499 36.3303 76 40 76C40.5558 76 41.1088 75.9874 41.6587 75.9624C60.3752 75.1136 75.3675 59.9731 75.9805 41.196C75.9935 40.7989 76 40.4002 76 40C76 20.1178 59.8823 4 40 4C20.1178 4 4 20.1178 4 40C4 48.2364 6.76011 55.8431 11.4225 61.9142L11.445 61.9436L11.4683 61.9724C13.4759 64.4571 14.6761 67.6137 14.6761 71.0588C14.6761 71.4774 14.6584 71.8912 14.6238 72.2995L14.4043 74.8909L16.9383 75.4758C18.4259 75.8192 19.9729 76 21.5584 76C24.3475 76 27.0123 75.4406 29.4418 74.4261ZM40 10C23.4315 10 10 23.4315 10 40C10 46.863 12.2911 53.1822 16.16 58.2322C18.7717 61.4773 20.4154 65.5407 20.6476 69.9719C20.9486 69.9905 21.2523 70 21.5584 70C23.8542 70 26.0171 69.4675 27.9381 68.5222L29.058 67.971L30.2384 68.3769C33.2947 69.428 36.5774 70 40 70C40.3852 70 40.7687 69.9928 41.1502 69.9784C56.7142 69.3917 69.2437 56.9483 69.9671 41.4196C69.9889 40.9493 70 40.476 70 40C70 23.4315 56.5685 10 40 10Z" fill="currentColor" />
                                                    </svg>
                                                    <p>Help Center</p>
                                                </a>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Logout Confirmation Popup */}
            {showLogoutConfirm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[150]">
                    <div className="bg-white rounded-lg shadow-2xl p-6 max-w-sm mx-4">
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Not your account?</h3>
                        <p className="text-sm text-gray-600 mb-6">
                            Please Logout and Login with your other account
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowLogoutConfirm(false)}
                                className="flex-1 px-4 py-2 border-2 border-red-600 text-red-600 font-semibold rounded-lg hover:bg-red-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={performLogout}
                                className="flex-1 px-4 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
