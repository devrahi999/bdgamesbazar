/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '../../../lib/firebase';

type EditState = { id: string; field: string; value: string } | null;

export default function ManagePackages() {
    const [packages, setPackages] = useState<any[]>([]);
    const [deals, setDeals] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState<'packages' | 'deals'>('packages');
    const [pkgForm, setPkgForm] = useState({ diamonds: '', price: '', isPopular: false });
    const [dealForm, setDealForm] = useState({ name: '', price: '', isHot: false });
    const [editing, setEditing] = useState<EditState>(null);
    const [saving, setSaving] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [pkgSnap, dealSnap] = await Promise.all([
                getDocs(collection(db, 'packages')),
                getDocs(collection(db, 'specialDeals'))
            ]);
            setPackages(pkgSnap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a: any, b: any) => a.price - b.price));
            setDeals(dealSnap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a: any, b: any) => a.price - b.price));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const addPackage = async (e: React.FormEvent) => {
        e.preventDefault();
        await addDoc(collection(db, 'packages'), {
            diamonds: Number(pkgForm.diamonds),
            price: Number(pkgForm.price),
            isPopular: pkgForm.isPopular
        });
        setPkgForm({ diamonds: '', price: '', isPopular: false });
        fetchData();
    };

    const addDeal = async (e: React.FormEvent) => {
        e.preventDefault();
        await addDoc(collection(db, 'specialDeals'), {
            name: dealForm.name,
            price: Number(dealForm.price),
            isHot: dealForm.isHot
        });
        setDealForm({ name: '', price: '', isHot: false });
        fetchData();
    };

    const deleteItem = async (col: string, id: string) => {
        if (!confirm('Delete this item?')) return;
        await deleteDoc(doc(db, col, id));
        fetchData();
    };

    const startEdit = (id: string, field: string, value: string) => {
        setEditing({ id, field, value });
    };

    const saveEdit = async (col: string) => {
        if (!editing) return;
        setSaving(true);
        try {
            const numFields = ['diamonds', 'price'];
            const val = numFields.includes(editing.field) ? Number(editing.value) : editing.value;
            await updateDoc(doc(db, col, editing.id), { [editing.field]: val });
            setEditing(null);
            fetchData();
        } finally {
            setSaving(false);
        }
    };

    const toggleFlag = async (col: string, id: string, field: string, current: boolean) => {
        await updateDoc(doc(db, col, id), { [field]: !current });
        fetchData();
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-6 h-6 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-5">
            <div>
                <h1 className="text-xl font-semibold text-gray-900">Packages & Deals</h1>
                <p className="text-sm text-gray-500 mt-0.5">Manage the products shown on your storefront. Click any cell to edit.</p>
            </div>

            {/* Tab switcher */}
            <div className="flex bg-gray-100 p-0.5 rounded-lg w-fit gap-0.5">
                {(['packages', 'deals'] as const).map(t => (
                    <button
                        key={t}
                        onClick={() => setTab(t)}
                        className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors capitalize ${
                            tab === t ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        {t === 'packages' ? `Packages (${packages.length})` : `Deals (${deals.length})`}
                    </button>
                ))}
            </div>

            {tab === 'packages' && (
                <div className="space-y-4">
                    {/* Add form */}
                    <form onSubmit={addPackage} className="bg-white rounded-lg border border-gray-200 p-4">
                        <h3 className="text-sm font-semibold text-gray-900 mb-3">Add New Package</h3>
                        <div className="flex gap-3 flex-wrap">
                            <input
                                required type="number" placeholder="Diamonds" min="1"
                                className="border border-gray-200 text-sm rounded-md px-3 py-2 w-36 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                                value={pkgForm.diamonds}
                                onChange={e => setPkgForm(p => ({ ...p, diamonds: e.target.value }))}
                            />
                            <input
                                required type="number" placeholder="Price (৳)" min="1"
                                className="border border-gray-200 text-sm rounded-md px-3 py-2 w-36 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                                value={pkgForm.price}
                                onChange={e => setPkgForm(p => ({ ...p, price: e.target.value }))}
                            />
                            <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                                <input
                                    type="checkbox" checked={pkgForm.isPopular}
                                    onChange={e => setPkgForm(p => ({ ...p, isPopular: e.target.checked }))}
                                    className="rounded text-red-600 focus:ring-red-500"
                                />
                                Popular
                            </label>
                            <button type="submit" className="bg-red-600 text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-red-700 transition-colors ml-auto">
                                Add
                            </button>
                        </div>
                    </form>

                    {/* Packages table with inline edit */}
                    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                        {packages.length === 0 ? (
                            <div className="p-8 text-center text-sm text-gray-400">No packages. Add one above.</div>
                        ) : (
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50 border-b border-gray-100">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Diamonds</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Price (৳)</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Popular</th>
                                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wide">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {packages.map(pkg => (
                                        <tr key={pkg.id} className="hover:bg-gray-50 transition-colors">
                                            {/* Diamonds — inline editable */}
                                            <td className="px-4 py-3 font-medium text-gray-900">
                                                {editing !== null && editing.id === pkg.id && editing.field === 'diamonds' ? (
                                                    <div className="flex items-center gap-1">
                                                        <input
                                                            type="number" className="border border-red-300 rounded px-2 py-1 text-sm w-24 focus:outline-none focus:ring-1 focus:ring-red-500"
                                                            value={editing.value}
                                                            onChange={e => setEditing(s => s ? { ...s, value: e.target.value } : null)}
                                                            autoFocus
                                                        />
                                                        <button onClick={() => saveEdit('packages')} disabled={saving} className="text-green-600 hover:text-green-700 text-xs font-medium">Save</button>
                                                        <button onClick={() => setEditing(null)} className="text-gray-400 hover:text-gray-600 text-xs">✕</button>
                                                    </div>
                                                ) : (
                                                    <span onClick={() => startEdit(pkg.id, 'diamonds', `${pkg.diamonds}`)} className="cursor-pointer hover:text-red-600 transition-colors" title="Click to edit">
                                                        {pkg.diamonds} 💎
                                                    </span>
                                                )}
                                            </td>
                                            {/* Price — inline editable */}
                                            <td className="px-4 py-3 font-semibold text-gray-900">
                                                {editing !== null && editing.id === pkg.id && editing.field === 'price' ? (
                                                    <div className="flex items-center gap-1">
                                                        <input
                                                            type="number" className="border border-red-300 rounded px-2 py-1 text-sm w-24 focus:outline-none focus:ring-1 focus:ring-red-500"
                                                            value={editing.value}
                                                            onChange={e => setEditing(s => s ? { ...s, value: e.target.value } : null)}
                                                            autoFocus
                                                        />
                                                        <button onClick={() => saveEdit('packages')} disabled={saving} className="text-green-600 hover:text-green-700 text-xs font-medium">Save</button>
                                                        <button onClick={() => setEditing(null)} className="text-gray-400 hover:text-gray-600 text-xs">✕</button>
                                                    </div>
                                                ) : (
                                                    <span onClick={() => startEdit(pkg.id, 'price', `${pkg.price}`)} className="cursor-pointer hover:text-red-600 transition-colors" title="Click to edit">
                                                        ৳{pkg.price}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <button onClick={() => toggleFlag('packages', pkg.id, 'isPopular', pkg.isPopular)} className={`text-xs font-medium px-2 py-0.5 rounded-full transition-colors ${pkg.isPopular ? 'bg-red-100 text-red-600 hover:bg-red-200' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}`}>
                                                    {pkg.isPopular ? 'Popular ✓' : 'Set Popular'}
                                                </button>
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <button onClick={() => deleteItem('packages', pkg.id)} className="text-xs text-gray-400 hover:text-red-600 font-medium transition-colors">Delete</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            )}

            {tab === 'deals' && (
                <div className="space-y-4">
                    {/* Add form */}
                    <form onSubmit={addDeal} className="bg-white rounded-lg border border-gray-200 p-4">
                        <h3 className="text-sm font-semibold text-gray-900 mb-3">Add New Deal</h3>
                        <div className="flex gap-3 flex-wrap">
                            <input
                                required type="text" placeholder="Deal name"
                                className="border border-gray-200 text-sm rounded-md px-3 py-2 flex-1 min-w-44 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                                value={dealForm.name}
                                onChange={e => setDealForm(p => ({ ...p, name: e.target.value }))}
                            />
                            <input
                                required type="number" placeholder="Price (৳)" min="1"
                                className="border border-gray-200 text-sm rounded-md px-3 py-2 w-36 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                                value={dealForm.price}
                                onChange={e => setDealForm(p => ({ ...p, price: e.target.value }))}
                            />
                            <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                                <input type="checkbox" checked={dealForm.isHot} onChange={e => setDealForm(p => ({ ...p, isHot: e.target.checked }))} className="rounded text-red-600 focus:ring-red-500" />
                                Hot
                            </label>
                            <button type="submit" className="bg-red-600 text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-red-700 transition-colors ml-auto">
                                Add
                            </button>
                        </div>
                    </form>

                    {/* Deals table with inline edit */}
                    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                        {deals.length === 0 ? (
                            <div className="p-8 text-center text-sm text-gray-400">No deals yet. Add one above.</div>
                        ) : (
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50 border-b border-gray-100">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Name</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Price (৳)</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Hot</th>
                                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wide">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {deals.map(deal => (
                                        <tr key={deal.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-4 py-3 font-medium text-gray-900">
                                                {editing !== null && editing.id === deal.id && editing.field === 'name' ? (
                                                    <div className="flex items-center gap-1">
                                                        <input
                                                            type="text" className="border border-red-300 rounded px-2 py-1 text-sm w-44 focus:outline-none focus:ring-1 focus:ring-red-500"
                                                            value={editing.value}
                                                            onChange={e => setEditing(s => s ? { ...s, value: e.target.value } : null)}
                                                            autoFocus
                                                        />
                                                        <button onClick={() => saveEdit('specialDeals')} disabled={saving} className="text-green-600 hover:text-green-700 text-xs font-medium">Save</button>
                                                        <button onClick={() => setEditing(null)} className="text-gray-400 text-xs">✕</button>
                                                    </div>
                                                ) : (
                                                    <span onClick={() => startEdit(deal.id, 'name', deal.name)} className="cursor-pointer hover:text-red-600 transition-colors" title="Click to edit">{deal.name}</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 font-semibold text-gray-900">
                                                {editing !== null && editing.id === deal.id && editing.field === 'price' ? (
                                                    <div className="flex items-center gap-1">
                                                        <input
                                                            type="number" className="border border-red-300 rounded px-2 py-1 text-sm w-24 focus:outline-none focus:ring-1 focus:ring-red-500"
                                                            value={editing.value}
                                                            onChange={e => setEditing(s => s ? { ...s, value: e.target.value } : null)}
                                                            autoFocus
                                                        />
                                                        <button onClick={() => saveEdit('specialDeals')} disabled={saving} className="text-green-600 hover:text-green-700 text-xs font-medium">Save</button>
                                                        <button onClick={() => setEditing(null)} className="text-gray-400 text-xs">✕</button>
                                                    </div>
                                                ) : (
                                                    <span onClick={() => startEdit(deal.id, 'price', `${deal.price}`)} className="cursor-pointer hover:text-red-600 transition-colors" title="Click to edit">৳{deal.price}</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <button onClick={() => toggleFlag('specialDeals', deal.id, 'isHot', deal.isHot)} className={`text-xs font-medium px-2 py-0.5 rounded-full transition-colors ${deal.isHot ? 'bg-orange-100 text-orange-600 hover:bg-orange-200' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}`}>
                                                    {deal.isHot ? 'Hot 🔥 ✓' : 'Set Hot'}
                                                </button>
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <button onClick={() => deleteItem('specialDeals', deal.id)} className="text-xs text-gray-400 hover:text-red-600 font-medium transition-colors">Delete</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
