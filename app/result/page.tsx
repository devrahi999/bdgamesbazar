import Link from 'next/link';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import Header from '../../components/Header';

export const dynamic = 'force-dynamic';

export default async function ResultPage({
    searchParams,
}: {
    searchParams: Promise<{ display_id?: string }>
}) {
    const params = await searchParams;
    const orderId = params.display_id ?? '—';

    let pkg = '—';
    let amount: string | number = '—';
    let time = '—';

    if (orderId && orderId !== '—') {
        try {
            const docSnap = await getDoc(doc(db, 'orders', orderId));
            if (docSnap.exists()) {
                const data = docSnap.data();
                pkg = data.packageName || '—';
                amount = data.amount || '—';

                if (data.createdAt) {
                    const now = data.createdAt.toDate ? data.createdAt.toDate() : new Date();
                    time = now.toLocaleDateString('en-GB', {
                        day: '2-digit', month: '2-digit', year: 'numeric',
                        hour: '2-digit', minute: '2-digit', second: '2-digit',
                        hour12: true,
                    }).replace(',', ',');
                } else {
                    const now = new Date();
                    time = now.toLocaleDateString('en-GB', {
                        day: '2-digit', month: '2-digit', year: 'numeric',
                        hour: '2-digit', minute: '2-digit', second: '2-digit',
                        hour12: true,
                    }).replace(',', ',');
                }
            }
        } catch (err) {
            console.error("Failed to fetch order", err);
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 pb-24">
            <Header />

            <main className="flex flex-1 flex-col mt-14">
                {/* Hero with background */}
                <div className="bg-[#F9F9F9]">
                    <div
                        className="mx-auto flex min-h-[250px] w-full flex-col items-center justify-center bg-cover bg-center bg-no-repeat px-6 pb-9 pt-8 text-center md:max-w-[600px] md:bg-contain"
                        style={{ backgroundImage: 'url("https://assets.garena.com/gop/mshop/www/live/assets/free-fire-64e322a0.jpg")' }}
                    >
                        {/* Green checkmark SVG */}
                        <svg width="1em" height="1em" viewBox="0 0 90 90" fill="none" xmlns="http://www.w3.org/2000/svg" className="mb-5 text-[80px]">
                            <g clipPath="url(#clip0_1200_20221)">
                                <path d="M45 0C56.9774 0 67.8619 4.6794 75.925 12.3098L70.539 16.8614C63.792 10.734 54.832 7 45 7C24.0132 7 7 24.0132 7 45C7 65.9868 24.0132 83 45 83C65.9868 83 83 65.9868 83 45C83 38.173 81.1997 31.7666 78.0479 26.2294L82.8327 20.6244C87.3679 27.6487 90 36.017 90 45C90 69.8528 69.8528 90 45 90C20.1472 90 0 69.8528 0 45C0 20.1472 20.1472 0 45 0Z" fill="url(#paint0_linear_1200_20221)" />
                                <path d="M26.674 42.1661L40.2705 59.7618C41.1683 60.9236 42.9017 60.9816 43.8751 59.8822L83.2346 15.4295C83.9457 14.6263 83.9094 13.4085 83.1517 12.6491C82.3925 11.8883 81.1721 11.8508 80.3677 12.5635L41.5 46.9997L31.1913 37.9281C29.9592 36.8437 28.0966 36.9031 26.9359 38.0637C25.8291 39.1706 25.7169 40.9275 26.674 42.1661Z" fill="url(#paint1_linear_1200_20221)" />
                            </g>
                            <defs>
                                <linearGradient id="paint0_linear_1200_20221" x1="44.8584" y1="0" x2="44.8584" y2="90" gradientUnits="userSpaceOnUse">
                                    <stop stopColor="#34D17D" />
                                    <stop offset="1" stopColor="#21C46D" />
                                </linearGradient>
                                <linearGradient id="paint1_linear_1200_20221" x1="44.8584" y1="0" x2="44.8584" y2="90" gradientUnits="userSpaceOnUse">
                                    <stop stopColor="#34D17D" />
                                    <stop offset="1" stopColor="#21C46D" />
                                </linearGradient>
                                <clipPath id="clip0_1200_20221">
                                    <rect width="90" height="90" fill="white" />
                                </clipPath>
                            </defs>
                        </svg>

                        <div className="mb-2 text-xl font-bold text-gray-900">Payment Completed!</div>
                        <div className="text-sm text-gray-600 flex flex-col gap-5">
                            <div>
                                Transaction ID<br />
                                <span className="font-medium text-gray-800">{orderId}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Details */}
                <div className="mx-auto flex w-full grow flex-col gap-y-4 p-4 md:max-w-[552px]">
                    <dl className="grid grid-cols-2 gap-x-3.5 divide-y divide-gray-100">
                        <dt className="py-3 text-sm text-gray-600">Total Amount</dt>
                        <dd className="break-words py-3 text-end text-sm font-medium text-gray-900">
                            <div className="flex items-center justify-end gap-1">
                                ৳{amount}
                            </div>
                        </dd>

                        <dt className="py-3 text-sm text-gray-600">Package</dt>
                        <dd className="break-words py-3 text-end text-sm font-medium text-gray-900">{pkg}</dd>

                        <dt className="py-3 text-sm text-gray-600">Game</dt>
                        <dd className="break-words py-3 text-end text-sm font-medium text-gray-900">Free Fire</dd>

                        <dt className="py-3 text-sm text-gray-600">Payment Method</dt>
                        <dd className="break-words py-3 text-end text-sm font-medium text-gray-900">Garena Pay BD</dd>

                        <dt className="py-3 text-sm text-gray-600">Transaction Time</dt>
                        <dd className="break-words py-3 text-end text-sm font-medium text-gray-900">{time}</dd>
                    </dl>

                    <Link
                        href="/"
                        className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-md border py-1 text-center leading-none transition-colors border-red-600 bg-red-600 text-white hover:bg-red-700 hover:border-red-700 px-5 text-base font-bold h-11 w-full"
                    >
                        Back to Home Page
                    </Link>
                </div>
            </main>
        </div>
    );
}
