'use client';


import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import Link from 'next/link';
import { collection, doc, setDoc, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import Header from '../components/Header';


// Mock data types
type User = {
    id: string;
    player_id: string;
    username: string;
    avatar_url: string | null;
    shells_balance: number;
};

type Package = {
    id: string;
    diamonds: number;
    price: number;
    isPopular?: boolean;
};

type Deal = {
    id: string;
    name: string;
    type: string;
    price: number;
    isHot?: boolean;
};

export default function HomePage() {
    const [user, setUser] = useState<User | null>(null);
    const [playerId, setPlayerId] = useState('');
    const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
    const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);

    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const [recentLogins, setRecentLogins] = useState<{ player_id: string; username: string }[]>([]);
    const [showRecentDropdown, setShowRecentDropdown] = useState(false);
    const [showInfoPopup, setShowInfoPopup] = useState(false);
    const [dealInfoPopup, setDealInfoPopup] = useState<string | null>(null);
    const [isLoggingIn, setIsLoggingIn] = useState(false);
    const [isProcessingOrder, setIsProcessingOrder] = useState(false);

    // Load recent logins and persisted user from localStorage on mount
    useEffect(() => {
        try {
            const storedRecents = localStorage.getItem('recentLogins');
            if (storedRecents) setRecentLogins(JSON.parse(storedRecents));

            const storedUser = localStorage.getItem('currentUser');
            if (storedUser) setUser(JSON.parse(storedUser));
        } catch { }
    }, []);

    const handleLogout = useCallback(() => {
        setUser(null);
        localStorage.removeItem('currentUser');
        setShowLogoutConfirm(false);
    }, []);

    const handleLogoutClick = useCallback(() => {
        setShowLogoutConfirm(true);
    }, []);



    const [packages, setPackages] = useState<Package[]>([
        { id: '1', diamonds: 115, price: 45 },
        { id: '2', diamonds: 240, price: 90, isPopular: true },
        { id: '3', diamonds: 610, price: 225 },
        { id: '4', diamonds: 1240, price: 450, isPopular: true },
        { id: '5', diamonds: 2530, price: 900 }
    ]);
    const [specialDeals, setSpecialDeals] = useState<Deal[]>([
        { id: '1', name: 'Weekly Membership', type: 'weekly', price: 100, isHot: true },
        { id: '2', name: 'Monthly Membership', type: 'monthly', price: 350, isHot: true },
        { id: '3', name: 'Evo Access 3D', type: 'evo_3d', price: 150 },
        { id: '4', name: 'Evo Access 7D', type: 'evo_7d', price: 300 },
        { id: '5', name: 'Evo Access 30D', type: 'evo_30d', price: 1000 },
        { id: '6', name: 'Weekly Lite', type: 'weekly_lite', price: 50 }
    ]);

    useEffect(() => {
        const unsubscribePackages = onSnapshot(collection(db, 'packages'), (snapshot) => {
            const pkgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Package[];
            if (pkgs.length > 0) setPackages(pkgs.sort((a, b) => a.price - b.price));
        }, (error) => {
            console.error("Failed to fetch packages from Firebase:", error);
        });

        const unsubscribeDeals = onSnapshot(collection(db, 'specialDeals'), (snapshot) => {
            const deals = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Deal[];
            if (deals.length > 0) setSpecialDeals(deals.sort((a, b) => a.price - b.price));
        }, (error) => {
            console.error("Failed to fetch deals from Firebase:", error);
        });

        return () => {
            unsubscribePackages();
            unsubscribeDeals();
        };
    }, []);

    const lastLoginAttempt = useRef(0);

    const handlePlayerLogin = useCallback(async (idToLogin?: string | React.MouseEvent) => {
        const targetId = typeof idToLogin === 'string' ? idToLogin : playerId;
        if (!targetId.trim()) return;

        const now = Date.now();
        if (now - lastLoginAttempt.current < 3000) {
            alert('Please wait a few seconds before trying again. Anti-spam protection is active.');
            return;
        }
        lastLoginAttempt.current = now;

        setIsLoggingIn(true);
        try {
            const response = await fetch(`/api/info?id=${targetId}`);
            const result = await response.json();

            if (result.status === "200" && result.data?.basicInfo?.nickname) {
                const nickname = result.data.basicInfo.nickname;
                
                const loggedInUser: User = {
                    id: 'ff-user-id',
                    player_id: targetId,
                    username: nickname,
                    avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${targetId}`,
                    shells_balance: 0,
                };
                
                setUser(loggedInUser);
                localStorage.setItem('currentUser', JSON.stringify(loggedInUser));
                window.dispatchEvent(new CustomEvent('user-login', { detail: loggedInUser }));
                setShowRecentDropdown(false);

                // Save to recent logins (localStorage)
                setRecentLogins(prev => {
                    const filtered = prev.filter(r => r.player_id !== targetId);
                    const updated = [{ player_id: targetId, username: nickname }, ...filtered].slice(0, 5);
                    localStorage.setItem('recentLogins', JSON.stringify(updated));
                    return updated;
                });
            } else {
                alert('Player not found or invalid ID.');
            }
        } catch (error) {
            console.error('Login error:', error);
            alert('Failed to connect to server. Please try again.');
        } finally {
            setIsLoggingIn(false);
        }
    }, [playerId]);

    const handleSelectRecent = useCallback((pid: string) => {
        setPlayerId(pid);
        setShowRecentDropdown(false);
        handlePlayerLogin(pid);
    }, [handlePlayerLogin]);

    const handleDeleteRecent = useCallback((pid: string) => {
        setRecentLogins(prev => {
            const updated = prev.filter(r => r.player_id !== pid);
            sessionStorage.setItem('recentLogins', JSON.stringify(updated));
            return updated;
        });
    }, []);



    const totalCost = useMemo(() => {
        if (selectedPackage) return selectedPackage.price;
        if (selectedDeal) return selectedDeal.price;
        return 0;
    }, [selectedPackage, selectedDeal]);

    const handleBuyNow = useCallback(async () => {
        if (!user || totalCost === 0) return;

        setIsProcessingOrder(true);
        try {
            const packageName = selectedPackage ? `${selectedPackage.diamonds} Diamonds` : (selectedDeal ? selectedDeal.name : '');
            
            // Generate unique session token for Garena Pay & 19-digit document ID
            const sessionToken = "ORDER_" + Array.from(crypto.getRandomValues(new Uint8Array(16))).map(b => b.toString(16).padStart(2, '0')).join('');
            const docId = Date.now().toString() + Math.floor(100000 + Math.random() * 900000).toString();
            
            // Generate order and save to Firestore as PendingPayment
            const orderData = {
                userId: user.player_id,
                username: user.username,
                amount: totalCost,
                packageId: selectedPackage ? selectedPackage.id : (selectedDeal ? selectedDeal.id : null),
                packageName,
                paymentMethod: 'Garena Pay BD',
                sessionToken,
                status: 'PendingPayment',
                transaction_id: docId,
                createdAt: serverTimestamp()
            };
            
            await setDoc(doc(db, 'orders', docId), orderData);
            
            // Redirect to Garena Pay
            const callbackUrl = encodeURIComponent(`${window.location.origin}/api/payment-callback/${docId}`);
            const paymentUrl = `https://paygarena.vercel.app/payment?tk=${totalCost}&callback=${callbackUrl}&session=${sessionToken}&method=bkash`;
            
            window.location.href = paymentUrl;
        } catch (error) {
            console.error('Error initiating payment:', error);
            alert('Failed to initiate payment. Please try again.');
            setIsProcessingOrder(false);
        }
    }, [user, totalCost, selectedPackage, selectedDeal]);

    return (
        <div className="min-h-screen bg-gradient-light pb-24">
            <Header onLogoutProp={() => setUser(null)} />

            {/* Header - Dark Background with only Banner */}
            <header className="bg-gray-900 text-white py-0 md:py-4 mt-14 md:mt-14">
                <div className="w-full md:max-w-2xl md:mx-auto px-0 md:px-0">
                    {/* Hero Banner */}
                    <a href="https://shop.garena.my/app" target="_blank" rel="noopener noreferrer" className="block relative md:rounded-lg overflow-hidden aspect-[1147/425]">
                        <img
                            src="/banner.jpeg"
                            alt="New Channel To Top Up"
                            className="w-full h-full object-cover mx-auto"
                            onContextMenu={(e) => e.preventDefault()}
                            onDragStart={(e) => e.preventDefault()}
                        />
                    </a>
                </div>
            </header>

            {/* Main Content */}
            <main className="w-full max-w-5xl mx-auto py-3 md:py-6 px-3 lg:px-4 space-y-2 md:space-y-3">
                {/* Game Card - App Banner */}
                <div className="w-full">
                    <div className="relative flex items-center overflow-hidden transition-all rounded-t-lg rounded-b-none md:rounded-lg" id="app-banner">
                        <div
                            className="absolute h-full w-full rounded-t-lg rounded-b-none md:rounded-lg bg-[#BDBDC5] bg-cover bg-center"
                            style={{ backgroundImage: 'url("https://assets.bdgamesbazar.com/gop/mshop/www/live/assets/FF-4470ba9b.jpg")' }}
                        ></div>
                        <div className="relative flex items-center p-4 lg:p-6">
                            <img
                                className="h-11 w-11 lg:h-[72px] lg:w-[72px] rounded-xl"
                                src="/icon.png"
                                alt="Free Fire"
                                onContextMenu={(e) => e.preventDefault()}
                                onDragStart={(e) => e.preventDefault()}
                            />
                            <div className="ms-3 flex flex-col items-start lg:ms-5">
                                <div className="mb-1 text-base font-bold text-white lg:text-2xl leading-none">Free Fire</div>
                                <div className="flex items-center rounded border border-white/50 bg-black/[0.65] px-1.5 py-[5px] text-xs font-medium text-white lg:text-sm leading-none">
                                    <svg width="1em" height="1em" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="me-1">
                                        <path d="M54.125 34.1211C55.2966 32.9495 55.2966 31.05 54.125 29.8784C52.9534 28.7069 51.0539 28.7069 49.8823 29.8784L38.0037 41.7571L32.125 35.8784C30.9534 34.7069 29.0539 34.7069 27.8823 35.8784C26.7108 37.05 26.7108 38.9495 27.8823 40.1211L35.8823 48.1211C37.0539 49.2926 38.9534 49.2926 40.125 48.1211L54.125 34.1211Z" fill="currentColor"></path>
                                        <path fillRule="evenodd" clipRule="evenodd" d="M43.4187 3.4715C41.2965 2.28554 38.711 2.28554 36.5889 3.4715L8.07673 19.4055C6.19794 20.4555 4.97252 22.4636 5.02506 24.7075C5.36979 39.43 10.1986 63.724 37.0183 76.9041C38.8951 77.8264 41.1125 77.8264 42.9893 76.9041C69.809 63.724 74.6377 39.43 74.9825 24.7075C75.035 22.4636 73.8096 20.4555 71.9308 19.4055L43.4187 3.4715ZM39.5159 8.7091C39.8191 8.53968 40.1885 8.53968 40.4916 8.7091L68.9826 24.6313C68.6493 38.3453 64.2154 59.7875 40.343 71.5192C40.135 71.6214 39.8725 71.6214 39.6646 71.5192C15.7921 59.7875 11.3583 38.3453 11.025 24.6313L39.5159 8.7091Z" fill="currentColor"></path>
                                    </svg>
                                    100% Secure Payment
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                {/* Step 1: Login/Account - Wider, No border */}
                <section className="bg-white md:garena-card px-3 md:px-6 py-6 w-full mx-auto md:border-t-0 border-t-8 border-gray-100 rounded-lg md:rounded-lg">
                    <div className="md:max-w-[464px]">
                        {/* Section Header with pentagon marker */}
                    <div className="mb-3 flex items-center gap-2 text-lg leading-none text-gray-900 md:text-xl">
                        <div className="grid items-center">
                            <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="col-start-1 row-start-1 text-2xl text-red-600">
                                <path d="M0 3C0 1.34315 1.34315 0 3 0H21C22.6569 0 24 1.34315 24 3V15.7574C24 16.553 23.6839 17.3161 23.1213 17.8787L17.8787 23.1213C17.3161 23.6839 16.553 24 15.7574 24H3C1.34315 24 0 22.6569 0 21V3Z" fill="currentColor" />
                            </svg>
                            <div className="col-start-1 row-start-1 text-center text-base leading-none font-bold text-white">1</div>
                        </div>
                        <span className="font-bold">{user ? 'Account' : 'Login'}</span>
                        {user && (
                            <button
                                type="button"
                                onClick={handleLogoutClick}
                                className="ms-auto flex items-center text-sm leading-none text-gray-500 transition-opacity hover:opacity-70"
                            >
                                <svg width="1em" height="1em" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="me-1">
                                    <path fillRule="evenodd" clipRule="evenodd" d="M53.048 11.8069C51.8367 10.6764 49.9383 10.7418 48.8078 11.953C47.6773 13.1643 47.7428 15.0626 48.954 16.1932L58.3898 25H14.0007C12.3439 25 11.0007 26.3432 11.0007 28C11.0007 29.6569 12.3439 31 14.0007 31H66.0007C67.233 31 68.3399 30.2465 68.7917 29.1001C69.2436 27.9538 68.9485 26.6476 68.0477 25.8069L53.048 11.8069ZM26.9539 68.1932C28.1652 69.3237 30.0636 69.2582 31.1941 68.0469C32.3245 66.8356 32.259 64.9373 31.0477 63.8068L21.6114 55H66.0001C67.657 55 69.0001 53.6569 69.0001 52C69.0001 50.3432 67.657 49 66.0001 49H14.0001C12.7679 49 11.6609 49.7535 11.2091 50.8999C10.7572 52.0464 11.0524 53.3525 11.9532 54.1932L26.9539 68.1932Z" fill="currentColor" />
                                </svg>
                                Logout
                            </button>
                        )}
                    </div>

                    {/* Content Card */}
                    {!user ? (
                        <div className="relative rounded-md bg-gray-100 p-4 outline outline-1 -outline-offset-1 outline-gray-200 hover:outline-gray-300 transition-colors">
                            <form className="mb-0" onSubmit={(e) => { e.preventDefault(); handlePlayerLogin(); }}>
                                <label className="mb-2 flex items-center gap-1 text-[15px] leading-4 font-medium text-gray-900" htmlFor="player-id-input">
                                    Player ID
                                    <button
                                        type="button"
                                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setShowInfoPopup(true); }}
                                        className="rounded-full text-sm outline-none transition-opacity hover:opacity-70 text-gray-500"
                                    >
                                        <svg width="1em" height="1em" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <g clipPath="url(#clip_pid_info)">
                                                <path d="M4.8999 5.39848C4.89981 4.44579 5.67209 3.67344 6.62478 3.67344H7.37471C8.33038 3.67344 9.09977 4.45392 9.09971 5.40371C9.09967 6.05546 8.73195 6.65677 8.14619 6.94967L7.57416 7.23571C7.49793 7.27382 7.44978 7.35173 7.44978 7.43695V7.49844C7.44978 7.78839 7.21473 8.02344 6.92478 8.02344C6.63483 8.02344 6.39978 7.78839 6.39978 7.49844V7.43695C6.39978 6.95403 6.67262 6.51255 7.10456 6.29657L7.6766 6.01053C7.90385 5.8969 8.0497 5.66087 8.04971 5.40365C8.04973 5.0279 7.74459 4.72344 7.37471 4.72344H6.62478C6.25203 4.72344 5.94987 5.02563 5.9499 5.39838C5.94993 5.68833 5.7149 5.9234 5.42495 5.92343C5.135 5.92346 4.89993 5.68843 4.8999 5.39848Z" fill="currentColor" />
                                                <path d="M6.9999 10.1484C7.3865 10.1484 7.6999 9.83504 7.6999 9.44844C7.6999 9.06184 7.3865 8.74844 6.9999 8.74844C6.6133 8.74844 6.2999 9.06184 6.2999 9.44844C6.2999 9.83504 6.6133 10.1484 6.9999 10.1484Z" fill="currentColor" />
                                                <path fillRule="evenodd" clipRule="evenodd" d="M0.524902 6.99844C0.524902 3.42239 3.42386 0.523438 6.9999 0.523438C10.5759 0.523438 13.4749 3.42239 13.4749 6.99844C13.4749 10.5745 10.5759 13.4734 6.9999 13.4734C3.42386 13.4734 0.524902 10.5745 0.524902 6.99844ZM6.9999 1.57344C4.00376 1.57344 1.5749 4.00229 1.5749 6.99844C1.5749 9.99458 4.00376 12.4234 6.9999 12.4234C9.99605 12.4234 12.4249 9.99458 12.4249 6.99844C12.4249 4.00229 9.99605 1.57344 6.9999 1.57344Z" fill="currentColor" />
                                            </g>
                                            <defs>
                                                <clipPath id="clip_pid_info"><rect width="14" height="14" fill="white" /></clipPath>
                                            </defs>
                                        </svg>
                                    </button>
                                </label>
                                <div className="relative">
                                    <div className="flex">
                                        <div className="relative grow">
                                            <input
                                                id="player-id-input"
                                                type="text"
                                                autoComplete="off"
                                                placeholder="Please enter player ID here"
                                                value={playerId}
                                                onChange={(e) => setPlayerId(e.target.value)}
                                                className="w-full bg-white border border-gray-300 border-r-0 rounded-md rounded-r-none px-4 py-[13px] text-sm text-gray-900 placeholder:text-gray-400 focus:border-red-500 focus:outline-none"
                                            />
                                            {recentLogins.length > 0 && (
                                                <button
                                                    type="button"
                                                    onClick={() => setShowRecentDropdown(!showRecentDropdown)}
                                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600"
                                                >
                                                    <svg className={`w-4 h-4 transition-transform ${showRecentDropdown ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                                    </svg>
                                                </button>
                                            )}
                                        </div>
                                        <button
                                            type="submit"
                                            disabled={isLoggingIn || !playerId.trim()}
                                            className={`shrink-0 rounded-md rounded-l-none px-5 py-[13px] text-sm leading-none font-bold text-white transition-colors disabled:opacity-75 disabled:cursor-not-allowed ${isLoggingIn ? 'bg-black' : 'bg-red-600 hover:bg-red-700'}`}
                                        >
                                            Login
                                        </button>
                                    </div>

                                    {/* Recent Logins Overlay & Dropdown */}
                                    {showRecentDropdown && recentLogins.length > 0 && (
                                        <>
                                            {/* Mobile Backdrop */}
                                            <div
                                                className="fixed inset-0 bg-black/60 z-[60] md:hidden"
                                                onClick={() => setShowRecentDropdown(false)}
                                            ></div>
                                            
                                            {/* Dropdown Container (Dropdown on desktop, Bottom Sheet on mobile) */}
                                            <div className="fixed bottom-0 left-0 right-0 md:absolute md:top-full md:bottom-auto md:left-0 md:right-0 md:mt-1 bg-white border border-gray-200 rounded-t-2xl md:rounded-lg shadow-[0_-8px_30px_rgb(0,0,0,0.12)] md:shadow-lg z-[70] overflow-hidden max-h-[60vh] md:max-h-auto overflow-y-auto transform transition-transform duration-300 md:transform-none">
                                                {/* Mobile Drag Handle */}
                                                <div className="md:hidden flex justify-center py-3">
                                                    <div className="w-12 h-1.5 bg-gray-300 rounded-full"></div>
                                                </div>
                                                {recentLogins.map((recent) => (
                                                    <div
                                                        key={recent.player_id}
                                                        className="flex items-center gap-3 px-4 py-3 md:px-3 md:py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-0"
                                                        onClick={() => handleSelectRecent(recent.player_id)}
                                                    >
                                                        <img src="/icon.png" alt="" className="w-10 h-10 md:w-9 md:h-9 rounded-full border border-gray-200 object-cover" />
                                                        <div className="flex-1 min-w-0">
                                                            <div className="text-gray-900 text-sm md:text-sm font-medium">Username: {recent.username}</div>
                                                            <div className="text-gray-400 text-xs">Player ID: {recent.player_id}</div>
                                                        </div>
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); handleDeleteRecent(recent.player_id); }}
                                                            className="p-2 md:p-1.5 text-gray-300 hover:text-red-500 transition-colors"
                                                        >
                                                            <svg className="w-5 h-5 md:w-4 md:h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                            </svg>
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        </>
                                    )}
                                </div>
                            </form>
                        </div>
                    ) : (
                        <div className="relative flex items-center rounded-md p-3 bg-gray-100 outline outline-1 -outline-offset-1 outline-gray-200 hover:outline-gray-300 transition-colors">
                            <div className="me-3 h-9 w-9 shrink-0 overflow-hidden rounded-full">
                                <img className="block h-full w-full object-contain" src="/icon.png" alt="User" />
                            </div>
                            <div className="flex-1">
                                <div className="line-clamp-2 text-sm leading-none font-bold">Username: {user.username}</div>
                                <div className="mt-2 text-xs leading-none text-gray-500">Player ID: {user.player_id}</div>
                            </div>
                        </div>
                    )}
                </div>
            </section>

                {/* Step 2: Top-up Amount - Wider, No border */}
                <section className="relative z-10 bg-white md:garena-card px-3 md:px-6 py-6 w-full mx-auto md:border-t-0 border-t-8 border-gray-100 rounded-lg md:rounded-lg -mt-1 md:-mt-3">
                    {/* Section Header with pentagon marker */}
                    <div className="mb-4 flex items-center gap-1.5 text-lg leading-none text-gray-900 md:text-xl">
                        <div className="grid items-center scale-90 md:scale-100 origin-left">
                            <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="col-start-1 row-start-1 text-2xl text-red-600">
                                <path d="M0 3C0 1.34315 1.34315 0 3 0H21C22.6569 0 24 1.34315 24 3V15.7574C24 16.553 23.6839 17.3161 23.1213 17.8787L17.8787 23.1213C17.3161 23.6839 16.553 24 15.7574 24H3C1.34315 24 0 22.6569 0 21V3Z" fill="currentColor" />
                            </svg>
                            <div className="col-start-1 row-start-1 text-center text-base leading-none font-bold text-white">2</div>
                        </div>
                        <span className="font-bold">Top-up Amount</span>
                    </div>

                    {/* Tabs - Only Purchase left, styled as unclickable active tab per design */}
                    <div className="my-4 flex flex-wrap gap-3" role="tablist" aria-orientation="horizontal">
                        <button
                            className="min-w-[72px] rounded-full bg-red-50 text-red-600 px-3 py-2 text-sm leading-none font-medium outline outline-2 -outline-offset-2 outline-red-600"
                            role="tab"
                            type="button"
                            aria-selected="true"
                        >
                            Purchase
                        </button>
                    </div>

                    <div className="flex flex-col gap-4">
                        {/* Diamond Packages */}
                        <div className="flex flex-col empty:hidden">
                            <div className="flex flex-col gap-4 empty:hidden">
                                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6 md:gap-4 empty:hidden">
                                    {packages.map((pkg) => {
                                        const isSelected = selectedPackage?.id === pkg.id;
                                        return (
                                            <div key={pkg.id} className="relative">
                                                <div
                                                    onClick={() => {
                                                        setSelectedPackage(pkg);
                                                        setSelectedDeal(null);
                                                    }}
                                                    className={`group peer relative flex min-h-[50px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-md bg-gray-50 outline outline-1 -outline-offset-1 outline-gray-200 sm:min-h-[64px] md:min-h-[72px] transition-all ${isSelected ? 'bg-red-50 outline-2 -outline-offset-2 outline-red-600' : 'hover:outline-gray-300'}`}
                                                >
                                                    <div className="flex flex-1 items-center">
                                                        <img
                                                            className="me-1 h-3 w-3 object-contain md:h-4 md:w-4"
                                                            src="/diamond.png"
                                                            alt="Diamond"
                                                        />
                                                        <span className="text-sm leading-none font-medium md:text-lg max-[350px]:text-xs">
                                                            {pkg.diamonds.toLocaleString()}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* Special Deals */}
                        <div className="flex flex-col empty:hidden">
                            <div className="flex flex-col gap-4 empty:hidden">
                                <div>
                                    <div className="mb-2 flex items-center">
                                        <div className="text-base leading-none font-bold text-gray-500">
                                            Special Deals
                                        </div>
                                        <hr className="ms-2 grow border-gray-200" />
                                    </div>
                                    <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4 md:gap-4">
                                        {specialDeals.map((deal) => {
                                            const isSelected = selectedDeal?.id === deal.id;
                                            const dealImageMap: Record<string, string> = {
                                                weekly: '/weekly.png',
                                                monthly: '/monthly.png',
                                                evo_3d: '/evo-access-3d.png',
                                                evo_7d: '/evo-access-7d.png',
                                                evo_30d: '/evo-access-30d.png',
                                                weekly_lite: '/weekly-lite.png',
                                            };
                                            return (
                                                <div key={deal.id} className="relative">
                                                    <div
                                                        onClick={() => {
                                                            setSelectedDeal(deal);
                                                            setSelectedPackage(null);
                                                        }}
                                                        className={`group peer relative flex h-full cursor-pointer flex-col items-center rounded-md bg-gray-50 p-1.5 pb-2 outline outline-1 -outline-offset-1 outline-gray-200 transition-all ${isSelected ? 'bg-red-50 outline-2 -outline-offset-2 outline-red-600' : 'hover:outline-gray-300'}`}
                                                    >
                                                        <div className="relative mb-2 w-full overflow-hidden rounded-sm pt-[56.25%] bg-white">
                                                            <img
                                                                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                                                                src={dealImageMap[deal.type] ?? ''}
                                                                alt={deal.name}
                                                                onContextMenu={(e) => e.preventDefault()}
                                                                onDragStart={(e) => e.preventDefault()}
                                                                draggable={false}
                                                            />
                                                            {deal.isHot && (
                                                                <div className="absolute end-0 top-0 flex">
                                                                    <div className="h-0 border-x-2 border-y-[9px] border-red-600 border-b-transparent rtl:border-r-transparent border-l-transparent"></div>
                                                                    <div className="bg-red-600 px-1 py-[3px] text-xs leading-none font-bold text-white">
                                                                        Hot
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="flex items-center gap-1 w-full justify-center">
                                                            <div className="line-clamp-2 text-center text-sm leading-[18px] font-medium">
                                                                {deal.name}
                                                            </div>
                                                            <div className="flex shrink-0">
                                                                <button
                                                                    type="button"
                                                                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); setDealInfoPopup(deal.id); }}
                                                                    className="relative flex cursor-pointer text-gray-400 hover:text-gray-600 transition-colors"
                                                                >
                                                                    <svg width="1em" height="1em" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0 text-sm leading-none relative z-[1]">
                                                                        <path d="M44 26C44 23.7909 42.2091 22 40 22C37.7909 22 36 23.7909 36 26C36 28.2091 37.7909 30 40 30C42.2091 30 44 28.2091 44 26Z" fill="currentColor"></path>
                                                                        <path d="M43 54C43 55.6569 41.6569 57 40 57C38.3431 57 37 55.6569 37 54V37C37 35.3431 38.3431 34 40 34C41.6569 34 43 35.3431 43 37V54Z" fill="currentColor"></path>
                                                                        <path fillRule="evenodd" clipRule="evenodd" d="M5 25C5 13.9543 13.9543 5 25 5H55C66.0457 5 75 13.9543 75 25V55C75 66.0457 66.0457 75 55 75H25C13.9543 75 5 66.0457 5 55V25ZM25 11H55C62.732 11 69 17.268 69 25V55C69 62.732 62.732 69 55 69H25C17.268 69 11 62.732 11 55V25C11 17.268 17.268 11 25 11Z" fill="currentColor"></path>
                                                                    </svg>
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>


                {/* Step 3: Payment Method - Wider, No border */}
                <section className="bg-white md:garena-card px-3 md:px-6 py-6 w-full mx-auto md:border-t-0 border-t-8 border-gray-100 rounded-none md:rounded-lg" style={{ minHeight: '150px' }}>
                    <div className="flex flex-col" role="radiogroup">
                        {/* Section Header */}
                        <div id="channel-section" className="mb-3 flex scroll-mt-36 items-center gap-1.5 text-lg leading-none font-bold text-gray-900 md:text-xl">
                            <div className="grid items-center scale-90 md:scale-100 origin-left" data-marker="true">
                                <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="col-start-1 row-start-1 text-2xl text-red-600">
                                    <path d="M0 3C0 1.34315 1.34315 0 3 0H21C22.6569 0 24 1.34315 24 3V15.7574C24 16.553 23.6839 17.3161 23.1213 17.8787L17.8787 23.1213C17.3161 23.6839 16.553 24 15.7574 24H3C1.34315 24 0 22.6569 0 21V3Z" fill="currentColor"></path>
                                </svg>
                                <div className="col-start-1 row-start-1 text-center text-base leading-none text-white">3</div>
                            </div>
                            <div>Payment Method</div>
                        </div>

                        {/* Notice Text */}
                        <div className="mb-4 text-xs font-normal text-gray-500">
                            <svg width="1em" height="1em" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="inline-block align-middle text-base leading-none me-1">
                                <path fillRule="evenodd" clipRule="evenodd" d="M9 18C9 11.9249 13.9249 7 20 7H60C66.0751 7 71 11.9249 71 18V62C71 68.0751 66.0751 73 60 73H20C13.9249 73 9 68.0751 9 62V18ZM20 13C17.2386 13 15 15.2386 15 18V62C15 64.7614 17.2386 67 20 67H60C62.7614 67 65 64.7614 65 62V18C65 15.2386 62.7614 13 60 13H20ZM23 31C23 29.3431 24.3431 28 26 28H54C55.6569 28 57 29.3431 57 31C57 32.6569 55.6569 34 54 34H26C24.3431 34 23 32.6569 23 31ZM26 46C24.3431 46 23 47.3431 23 49C23 50.6569 24.3431 52 26 52H42C43.6569 52 45 50.6569 45 49C45 47.3431 43.6569 46 42 46H26Z" fill="currentColor"></path>
                            </svg>
                            <span>Pay securely with Garena Pay BD to top up your Free Fire Diamonds instantly.</span>
                        </div>

                        {/* Payment Cards */}
                        <div className="grid grid-cols-2 gap-2.5 md:gap-4 md:max-w-sm">
                            {/* Garena Pay BD Payment (Single Choice) */}
                            <div className="relative scroll-mt-40 col-span-1">
                                <div
                                    className={`group peer relative flex h-full min-h-[60px] cursor-pointer rounded-md bg-red-50 p-2.5 outline outline-2 outline-offset-[-2px] outline-red-600 md:gap-3 md:p-3 items-center`}
                                >
                                    <img src="/mgarenalogo.png" alt="Garena Pay BD" className="h-8 object-contain mr-3" />
                                    <div className="flex w-full flex-col flex-wrap gap-x-0.5 gap-y-1 font-bold text-sm md:text-base text-gray-900">
                                        Garena Pay BD
                                    </div>
                                    <div className="absolute end-[3px] top-[3px] overflow-hidden rounded-[3px]">
                                        <div className="flex text-[10px] leading-none font-bold uppercase text-red-600">
                                            <svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-red-600"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Sticky Bottom Bar (Stops when main container ends, revealing footer naturally) */}
                {
                    (selectedPackage || selectedDeal) && (
                        <div className="pointer-events-none sticky bottom-0 z-[40]">
                            <div className="pointer-events-auto relative mx-auto flex w-full max-w-5xl items-center justify-between gap-4 border-t border-gray-200 bg-white p-3 md:justify-end md:gap-10 md:border-none lg:px-10 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] md:shadow-none mb-0 md:mb-2">
                                <div className="flex flex-col md:items-end w-full">
                                    <div className="flex items-center gap-1 text-sm leading-[14px] font-bold text-gray-700 w-full mb-0.5">
                                        {selectedPackage ? (
                                            <>
                                                <img className="h-4 w-4 object-contain" src="/diamond.png" alt="Diamond" />
                                                <span dir="ltr">{selectedPackage?.diamonds}</span>
                                            </>
                                        ) : selectedDeal ? (
                                            <span dir="ltr">{selectedDeal?.name}</span>
                                        ) : null}
                                    </div>
                                    <div className="flex items-center w-full justify-between mt-0">
                                        <div className="flex items-center gap-1">
                                            <span className="font-medium text-gray-800 text-sm md:text-base">Total:</span>
                                            <span className="items-center flex font-bold text-red-600 text-base md:text-lg">
                                                <span className="me-0.5 font-extrabold">৳</span>
                                                <span>{totalCost}</span>
                                            </span>
                                        </div>
                                        
                                        <button
                                            onClick={handleBuyNow}
                                            disabled={!user || isProcessingOrder}
                                            className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-md border py-1.5 transition-colors border-red-600 bg-red-600 text-white hover:bg-red-700 hover:border-red-700 px-6 text-base font-bold h-11 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                                        >
                                            {isProcessingOrder ? (
                                                <span className="text-lg flex items-center justify-center">Processing...</span>
                                            ) : (
                                                <>
                                                    <span className="text-lg h-[18px] w-[18px] flex items-center justify-center">
                                                        <svg width="1em" height="1em" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                            <path d="M54.125 34.1211C55.2966 32.9495 55.2966 31.05 54.125 29.8784C52.9534 28.7069 51.0539 28.7069 49.8823 29.8784L38.0037 41.7571L32.125 35.8784C30.9534 34.7069 29.0539 34.7069 27.8823 35.8784C26.7108 37.05 26.7108 38.9495 27.8823 40.1211L35.8823 48.1211C37.0539 49.2926 38.9534 49.2926 40.125 48.1211L54.125 34.1211Z" fill="currentColor"></path>
                                                            <path fillRule="evenodd" clipRule="evenodd" d="M43.4187 3.4715C41.2965 2.28554 38.711 2.28554 36.5889 3.4715L8.07673 19.4055C6.19794 20.4555 4.97252 22.4636 5.02506 24.7075C5.36979 39.43 10.1986 63.724 37.0183 76.9041C38.8951 77.8264 41.1125 77.8264 42.9893 76.9041C69.809 63.724 74.6377 39.43 74.9825 24.7075C75.035 22.4636 73.8096 20.4555 71.9308 19.4055L43.4187 3.4715ZM39.5159 8.7091C39.8191 8.53968 40.1885 8.53968 40.4916 8.7091L68.9826 24.6313C68.6493 38.3453 64.2154 59.7875 40.343 71.5192C40.135 71.6214 39.8725 71.6214 39.6646 71.5192C15.7921 59.7875 11.3583 38.3453 11.025 24.6313L39.5159 8.7091Z" fill="currentColor"></path>
                                                        </svg>
                                                    </span>
                                                    Buy Now
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )
                }

            </main>

            {/* Footer Section - Below everything */}
            <footer className="w-full bg-white md:bg-transparent mt-4 mb-8">
                <div className="mx-auto flex w-full max-w-5xl flex-col items-center justify-between gap-y-4 px-4 py-6 md:flex-row md:py-8 lg:px-10">
                    <div className="flex flex-col gap-2">
                        <span className="text-sm font-bold text-gray-900 md:text-gray-500">© Garena Online. All rights reserved.</span>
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

            {/* Logout Confirmation Popup */}
            {
                showLogoutConfirm && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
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
                                    onClick={handleLogout}
                                    className="flex-1 px-4 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors"
                                >
                                    Logout
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* Info Popup Filter */}
            {showInfoPopup && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[110] p-4"
                    onClick={() => setShowInfoPopup(false)}
                >
                    <div
                        className="relative max-w-lg w-full rounded-lg overflow-hidden bg-white shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            onClick={() => setShowInfoPopup(false)}
                            className="absolute top-3 right-3 p-1.5 bg-black/50 hover:bg-black/70 rounded-full text-white transition-colors z-10 backdrop-blur-sm"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                        <img
                            src="/ff.jpg"
                            alt="Player ID Help"
                            className="w-full h-auto object-cover"
                        />
                    </div>
                </div>
            )}

            {/* Deal Info Popup */}
            {dealInfoPopup && (() => {
                const deal = specialDeals.find(d => d.id === dealInfoPopup);
                if (!deal) return null;
                const dealImageMap: Record<string, string> = {
                    weekly: '/weekly.png',
                    monthly: '/monthly.png',
                    evo_3d: '/evo-access-3d.png',
                    evo_7d: '/evo-access-7d.png',
                    evo_30d: '/evo-access-30d.png',
                    weekly_lite: '/weekly-lite.png',
                };
                const evoDays: Record<string, string> = { evo_3d: '3', evo_7d: '7', evo_30d: '30' };
                const isEvo = deal?.type?.startsWith('evo_');
                const description = isEvo && deal.type
                    ? `Unlock ${evoDays[deal.type]}-day access to various privileges, including free access to certain Evo Guns!`
                    : 'Get massive diamonds in total!';
                return (
                    <div
                        className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[120] p-4"
                        onClick={() => setDealInfoPopup(null)}
                    >
                        <div
                            className="relative bg-white rounded-lg overflow-hidden shadow-2xl max-w-xs w-full"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* White header with image */}
                            <div className="bg-white flex flex-col items-center justify-center py-5 px-4">
                                <img
                                    src={deal?.type ? dealImageMap[deal.type] ?? '' : ''}
                                    alt={deal?.name}
                                    className="h-28 w-auto object-contain select-none pointer-events-none"
                                    onContextMenu={(e) => e.preventDefault()}
                                    onDragStart={(e) => e.preventDefault()}
                                    draggable={false}
                                />
                                <h3 className="text-gray-900 font-bold text-base text-center mt-3">{deal?.name}</h3>
                            </div>
                            {/* Body */}
                            <div className="p-4">
                                <p className="text-gray-500 text-xs text-center leading-relaxed mb-4">{description}</p>
                                <button
                                    onClick={() => setDealInfoPopup(null)}
                                    className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-lg transition-all shadow-md hover:shadow-lg text-sm tracking-wide"
                                >
                                    OK
                                </button>
                            </div>
                        </div>
                    </div>
                );
            })()}
        </div>
    );
}



