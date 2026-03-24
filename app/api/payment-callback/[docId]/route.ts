/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../lib/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';

async function sendTelegramAlert(orderData: any, docId: string) {
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    
    if (!botToken || !chatId) return;

    const message = `🔔 *New Order Received!==* \n\n` +
                    `📦 *Package:* ${orderData.packageName || 'Unknown'}\n` +
                    `💵 *Amount:* ৳${orderData.amount || 0}\n` +
                    `👤 *Player ID:* \`${orderData.userId || 'Unknown'}\`\n` +
                    `🎮 *Username:* ${orderData.username || 'Unknown'}\n` +
                    `💳 *Method:* ${orderData.paymentMethod || 'Garena Pay BD'}\n` +
                    `📝 *Order ID:* \`${docId}\``;

    try {
        await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: chatId,
                text: message,
                parse_mode: 'Markdown'
            })
        });
    } catch (error) {
        console.error('Failed to send Telegram alert:', error);
    }
}

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ docId: string }> }
) {
    const { docId } = await params;

    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status');
    const txId = searchParams.get('txId');

    if (!docId) {
        return NextResponse.redirect(new URL(`/?payment=failed`, request.url));
    }

    if (status !== 'success') {
        const errorReason = searchParams.get('error') || searchParams.get('message') || 'cancelled';
        return NextResponse.redirect(new URL(`/?payment=${encodeURIComponent(errorReason)}`, request.url));
    }

    try {
        const docRef = doc(db, 'orders', docId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            await updateDoc(docRef, {
                status: 'Pending',
                txId: txId || 'UNKNOWN',
                updatedAt: new Date()
            });

            // Send Telegram alert
            await sendTelegramAlert(docSnap.data(), docId);
        }

        // Redirect to the result page with just the display_id
        return NextResponse.redirect(new URL(`/result?display_id=${docId}`, request.url));
    } catch (error) {
        console.error('Error updating order:', error);
        return NextResponse.redirect(new URL(`/?payment=error`, request.url));
    }
}
