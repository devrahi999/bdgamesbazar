import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const referer = request.headers.get('referer');
    const host = request.headers.get('host');

    // Security: Only allow requests that originate from our own website
    if (!referer || !referer.includes(host || '')) {
        return NextResponse.json({ status: "401", error: "Direct access is forbidden." }, { status: 401 });
    }

    if (!id) {
        return NextResponse.json({ status: "400", error: "Missing ID parameter" }, { status: 400 });
    }

    try {
        const apiUrl = process.env.NEXT_PUBLIC_FF_INFO_API || 'https://ff-name.ntureyc.xyz/info?id=';
        const response = await fetch(`${apiUrl}${id}`);
        const data = await response.json();
        
        return NextResponse.json(data);
    } catch (error) {
        console.error('API Fetch Error:', error);
        return NextResponse.json({ status: "500", error: "Failed to fetch player info" }, { status: 500 });
    }
}
