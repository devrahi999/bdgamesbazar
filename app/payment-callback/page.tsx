'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import Link from 'next/link';

function PaymentCallbackLogic() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [message, setMessage] = useState('Verifying your payment...');
    const [isError, setIsError] = useState(false);

    useEffect(() => {
        const verifyPayment = async () => {
            const status = searchParams.get('status');
            const txId = searchParams.get('txId');
            
            if (status === 'cancelled') {
                setMessage('Payment was cancelled.');
                setIsError(true);
                localStorage.removeItem('pendingPaymentOrder');
                return;
            }

            if (status === 'success') {
                try {
                    const pendingOrderStr = localStorage.getItem('pendingPaymentOrder');
                    if (!pendingOrderStr) {
                        setMessage('Order session expired or not found.');
                        setIsError(true);
                        return;
                    }

                    const pendingOrder = JSON.parse(pendingOrderStr);
                    
                    // Generate a 19-digit numerical document ID
                    // Timestamp (13 digits) + 6 random digits
                    const timestampStr = Date.now().toString();
                    const random6Digits = Math.floor(100000 + Math.random() * 900000).toString();
                    const docId = timestampStr + random6Digits;

                    // Save order to Firestore with custom 19-digit document ID
                    await setDoc(doc(db, 'orders', docId), {
                        userId: pendingOrder.userId,
                        username: pendingOrder.username,
                        amount: pendingOrder.amount,
                        packageId: pendingOrder.packageId,
                        packageName: pendingOrder.packageName,
                        paymentMethod: pendingOrder.paymentMethod,
                        sessionToken: pendingOrder.sessionToken,
                        txId: txId || 'N/A',
                        status: 'Pending',
                        createdAt: serverTimestamp()
                    });

                    // Clear session and redirect to result page
                    localStorage.removeItem('pendingPaymentOrder');
                    router.push(`/result?display_id=${docId}&pkg=${encodeURIComponent(pendingOrder.packageName)}&amount=${pendingOrder.amount}&method=${encodeURIComponent(pendingOrder.paymentMethod)}`);
                } catch (error) {
                    console.error('Failed to create order:', error);
                    setMessage('Failed to process order. Please contact support.');
                    setIsError(true);
                }
            } else {
                setMessage('Invalid tracking response.');
                setIsError(true);
            }
        };

        verifyPayment();
    }, [router, searchParams]);

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-lg p-8 max-w-sm w-full text-center">
                {!isError ? (
                    <div className="flex flex-col items-center">
                        <div className="w-12 h-12 border-4 border-red-200 border-t-red-600 rounded-full animate-spin mb-4"></div>
                        <h2 className="text-xl font-bold text-gray-900 mb-2">{message}</h2>
                        <p className="text-sm text-gray-500">Please do not close this window.</p>
                    </div>
                ) : (
                    <div className="flex flex-col items-center">
                        <svg className="w-16 h-16 text-red-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <h2 className="text-xl font-bold text-gray-900 mb-2">{message}</h2>
                        <Link href="/" className="mt-6 w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-lg transition-colors inline-block">
                            Return to Home
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}

export default function PaymentCallback() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-red-200 border-t-red-600 rounded-full animate-spin"></div>
            </div>
        }>
            <PaymentCallbackLogic />
        </Suspense>
    );
}
