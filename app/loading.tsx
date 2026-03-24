export default function Loading() {
    return (
        <div className="fixed inset-0 bg-white flex items-center justify-center z-[9999]">
            <div className="w-12 h-12 border-4 border-red-600 border-b-transparent rounded-full animate-spin"></div>
        </div>
    );
}
