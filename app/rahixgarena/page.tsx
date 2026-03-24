/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import Link from 'next/link';

export default function AdminDashboard() {
    const [stats, setStats] = useState({ orders: 0, packages: 0, deals: 0, revenue: 0, pending: 0 });
    const [recentOrders, setRecentOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const ordersSnap = await getDocs(collection(db, 'orders'));
                const pkgSnap = await getDocs(collection(db, 'packages'));
                const dealSnap = await getDocs(collection(db, 'specialDeals'));

                let revenue = 0;
                let pending = 0;
                ordersSnap.docs.forEach(d => {
                    const data = d.data();
                    if (data.status === 'Completed') revenue += (data.amount || 0);
                    if (data.status === 'Pending') pending++;
                });

                setStats({ orders: ordersSnap.size, packages: pkgSnap.size, deals: dealSnap.size, revenue, pending });

                const recent = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(5));
                const recentSnap = await getDocs(recent);
                setRecentOrders(recentSnap.docs.map(d => ({ id: d.id, ...d.data() })));
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-6 h-6 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    const statCards = [
        { label: 'Total Orders', value: stats.orders, sub: `${stats.pending} pending`, color: 'text-blue-600', bg: 'bg-blue-50' },
        { label: 'Completed Revenue', value: `৳${stats.revenue}`, sub: 'from completed orders', color: 'text-green-600', bg: 'bg-green-50' },
        { label: 'Packages', value: stats.packages, sub: 'standard packages', color: 'text-orange-600', bg: 'bg-orange-50' },
        { label: 'Special Deals', value: stats.deals, sub: 'active deals', color: 'text-purple-600', bg: 'bg-purple-50' },
    ];

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            <div>
                <h1 className="text-xl font-semibold text-gray-900">Dashboard</h1>
                <p className="text-sm text-gray-500 mt-0.5">Overview of your Garena TopUp operations.</p>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {statCards.map((card, i) => (
                    <div key={i} className="bg-white rounded-lg border border-gray-200 p-4">
                        <div className={`inline-flex items-center justify-center w-8 h-8 rounded-md ${card.bg} ${card.color} mb-3`}>
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                        </div>
                        <div className="text-2xl font-bold text-gray-900">{card.value}</div>
                        <div className="text-sm font-medium text-gray-700 mt-0.5">{card.label}</div>
                        <div className="text-xs text-gray-400 mt-0.5">{card.sub}</div>
                    </div>
                ))}
            </div>

            {/* Recent Orders */}
            <div className="bg-white rounded-lg border border-gray-200">
                <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-gray-900">Recent Orders</h2>
                    <Link href="/rahixgarena/orders" className="text-xs text-red-600 hover:text-red-700 font-medium">
                        View all →
                    </Link>
                </div>
                <div className="divide-y divide-gray-50">
                    {recentOrders.length === 0 ? (
                        <div className="px-5 py-10 text-center text-sm text-gray-400">No orders yet.</div>
                    ) : recentOrders.map(order => (
                        <div key={order.id} className="flex items-center justify-between px-5 py-3.5">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm font-semibold text-gray-600 shrink-0">
                                    {(order.username || '?').charAt(0).toUpperCase()}
                                </div>
                                <div className="min-w-0">
                                    <div className="text-sm font-medium text-gray-900 truncate">{order.username}</div>
                                    <div className="text-xs text-gray-400 truncate">{order.packageName}</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                                <span className="text-sm font-semibold text-gray-900">৳{order.amount}</span>
                                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                                    order.status === 'Completed'
                                        ? 'bg-green-100 text-green-700'
                                        : 'bg-yellow-100 text-yellow-700'
                                }`}>
                                    {order.status}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
