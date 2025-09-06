

type Loading = {
    loading: boolean;
};

export default function Loader({ loading }: Loading) {
    if (!loading) return null;

    return (
        <div className="fixed inset-0 bg-opacity-40 flex items-center justify-center z-50">
            <div className="w-16 h-16 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
        </div>
    );
}