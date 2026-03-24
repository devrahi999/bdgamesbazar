/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useEffect } from 'react';
import { collection, query, orderBy, getDocs, updateDoc, doc } from 'firebase/firestore';
import { db } from '../../../lib/firebase';

function CopyButton({ text }: { text: string }) {
    const [copied, setCopied] = useState(false);
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch { }
    };
    return (
        <button
            onClick={copy}
            className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-red-600 transition-colors ml-1"
            title="Copy"
        >
            {copied ? (
                <svg className="w-3.5 h-3.5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
            ) : (
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
            )}
        </button>
    );
}

export default function ManageOrders() {
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState<string | null>(null);
    const [selected, setSelected] = useState<any | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const filteredOrders = orders.filter(o => 
        (o.userId && o.userId.toLowerCase().includes(searchTerm.toLowerCase())) || 
        (o.id && o.id.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
            const snap = await getDocs(q);
            setOrders(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchOrders(); }, []);

    const toggleStatus = async (id: string, current: string) => {
        const next = current === 'Pending' ? 'Completed' : 'Pending';
        setUpdating(id);
        try {
            await updateDoc(doc(db, 'orders', id), { status: next });
            setOrders(prev => prev.map(o => o.id === id ? { ...o, status: next } : o));
            if (selected?.id === id) setSelected((s: any) => ({ ...s, status: next }));
        } finally {
            setUpdating(null);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-6 h-6 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto space-y-5">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-semibold text-gray-900">Orders</h1>
                    <p className="text-sm text-gray-500 mt-0.5">{orders.length} total orders</p>
                </div>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mt-3 sm:mt-0">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search UID or TxID..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="text-sm px-3 py-2 pl-9 rounded-md border border-gray-200 outline-none focus:border-red-500 w-full sm:w-64"
                        />
                        <svg className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                    <button
                        onClick={fetchOrders}
                        className="flex items-center justify-center gap-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 px-3 py-2 rounded-md hover:bg-gray-50 transition-colors w-full sm:w-auto"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        Refresh
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-4 py-3 font-medium text-gray-600 text-xs uppercase tracking-wide">Player</th>
                                <th className="px-4 py-3 font-medium text-gray-600 text-xs uppercase tracking-wide">Package</th>
                                <th className="px-4 py-3 font-medium text-gray-600 text-xs uppercase tracking-wide">Amount</th>
                                <th className="px-4 py-3 font-medium text-gray-600 text-xs uppercase tracking-wide">Status</th>
                                <th className="px-4 py-3 font-medium text-gray-600 text-xs uppercase tracking-wide">Date</th>
                                <th className="px-4 py-3 font-medium text-gray-600 text-xs uppercase tracking-wide text-right">Detail</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredOrders.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-12 text-center text-sm text-gray-400">No orders found.</td>
                                </tr>
                            ) : filteredOrders.map(order => (
                                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-4 py-3">
                                        <div className="font-medium text-gray-900">{order.username}</div>
                                        <div className="text-xs text-gray-400 mt-0.5">UID: {order.userId}</div>
                                    </td>
                                    <td className="px-4 py-3 text-gray-700">{order.packageName}</td>
                                    <td className="px-4 py-3 font-semibold text-gray-900">৳{order.amount}</td>
                                    <td className="px-4 py-3">
                                        <button
                                            onClick={() => toggleStatus(order.id, order.status)}
                                            disabled={updating === order.id}
                                            className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full transition-colors ${
                                                order.status === 'Completed'
                                                    ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                                    : 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                                            } ${updating === order.id ? 'opacity-50' : ''}`}
                                        >
                                            {updating === order.id && (
                                                <span className="w-2.5 h-2.5 rounded-full border border-current border-t-transparent animate-spin" />
                                            )}
                                            {order.status}
                                        </button>
                                    </td>
                                    <td className="px-4 py-3 text-gray-500 text-xs">
                                        {order.createdAt
                                            ? new Date(order.createdAt.seconds * 1000).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
                                            : 'Just now'}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <button
                                            onClick={() => setSelected(order)}
                                            className="text-xs text-gray-400 hover:text-red-600 transition-colors font-medium"
                                        >
                                            View
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Order Detail Modal */}
            {selected && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setSelected(null)}>
                    <div className="absolute inset-0 bg-black/40" />
                    <div
                        className="relative bg-white rounded-xl shadow-xl w-full max-w-md"
                        onClick={e => e.stopPropagation()}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                            <h3 className="font-semibold text-gray-900">Order Detail</h3>
                            <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {/* Body */}
                        <div className="p-5 space-y-4">
                            {/* Player */}
                            <div className="flex items-center gap-3">
                                <div className="w-11 h-11 rounded-full bg-gray-100 flex items-center justify-center font-semibold text-gray-700 text-lg">
                                    {(selected.username || '?').charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <div className="font-semibold text-gray-900">{selected.username}</div>
                                    <div className="text-xs text-gray-400 flex items-center gap-1">
                                        UID: <span className="font-mono">{selected.userId}</span>
                                        <CopyButton text={selected.userId} />
                                    </div>
                                </div>
                            </div>

                            {/* Transaction ID */}
                            <div className="bg-gray-50 border border-gray-100 rounded-lg p-3">
                                <div className="text-xs text-gray-400 font-medium mb-1">Transaction ID</div>
                                <div className="flex items-center gap-1">
                                    <span className="font-mono text-xs text-gray-800 break-all">{selected.id}</span>
                                    <CopyButton text={selected.id} />
                                </div>
                            </div>

                            {/* Details grid */}
                            <div className="grid grid-cols-2 gap-3 text-sm">
                                {[
                                    { label: 'Package', value: selected.packageName },
                                    { label: 'Amount', value: `৳${selected.amount}` },
                                    { label: 'Payment', value: selected.paymentMethod },
                                    {
                                        label: 'Date',
                                        value: selected.createdAt
                                            ? new Date(selected.createdAt.seconds * 1000).toLocaleString('en-GB')
                                            : 'Just now'
                                    },
                                ].map(({ label, value }) => (
                                    <div key={label} className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                                        <div className="text-xs text-gray-400 font-medium mb-0.5">{label}</div>
                                        <div className="font-semibold text-gray-900 text-sm">{value}</div>
                                    </div>
                                ))}
                            </div>

                            {/* Status + action */}
                            <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                                <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                                    selected.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                }`}>
                                    {selected.status}
                                </span>
                                <button
                                    onClick={() => toggleStatus(selected.id, selected.status)}
                                    disabled={updating === selected.id}
                                    className="text-sm font-medium bg-gray-900 hover:bg-gray-700 text-white px-4 py-2 rounded-md transition-colors disabled:opacity-50"
                                >
                                    {updating === selected.id ? 'Updating...' : `Mark ${selected.status === 'Completed' ? 'Pending' : 'Completed'}`}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
