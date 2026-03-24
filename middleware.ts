import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    const url = request.nextUrl.clone();
    const currentPath = url.pathname;

    // 1. Admin Panel Authorization (/rahixgarena/*)
    if (currentPath.startsWith('/rahixgarena')) {
        const authHeader = request.headers.get('authorization');

        if (!authHeader) {
            return new NextResponse('Unauthorized', {
                status: 401,
                headers: { 'WWW-Authenticate': 'Basic realm="Admin Panel"' },
            });
        }

        try {
            const authValue = authHeader.split(' ')[1];
            const [user, pwd] = atob(authValue).split(':');

            const validUser = process.env.ADMIN_USERNAME || 'garenaxscamxrahi';
            const validPwd = process.env.ADMIN_PASSWORD || '@Reddevil990@';

            if (user !== validUser || pwd !== validPwd) {
                return new NextResponse('Unauthorized', {
                    status: 401,
                    headers: { 'WWW-Authenticate': 'Basic realm="Admin Panel"' },
                });
            }
        } catch {
            return new NextResponse('Invalid Authorization Format', { status: 400 });
        }
    }

    // 2. Direct Access Blocks for API and Result pages
    
    // /result page strictly needs display_id
    if (currentPath === '/result') {
        if (!url.searchParams.has('display_id')) {
            url.pathname = '/';
            return NextResponse.redirect(url);
        }
    }

    // /api/info strictly needs id
    if (currentPath === '/api/info') {
        if (!url.searchParams.has('id')) {
            url.pathname = '/';
            return NextResponse.redirect(url);
        }
    }

    // /api/payment-callback/* strictly needs a docId (the path part itself) and status query param
    if (currentPath.startsWith('/api/payment-callback')) {
        if (!url.searchParams.has('status')) {
            url.pathname = '/';
            return NextResponse.redirect(url);
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        '/rahixgarena/:path*',
        '/result',
        '/api/info',
        '/api/payment-callback/:path*'
    ]
};
