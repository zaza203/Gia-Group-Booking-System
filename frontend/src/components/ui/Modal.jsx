export const Modal = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
            <div className="bg-white rounded-gia max-w-md w-full max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between p-6 border-b border-gia-gray-light">
                    <h2 className="text-xl font-bold text-gia-gray-dark">{title}</h2>
                    <button
                        onClick={onClose}
                        className="text-gia-gray-medium hover:text-gia-gray-dark text-2xl leading-none"
                    >
                        ×
                    </button>
                </div>
                <div className="p-6">{children}</div>
            </div>
        </div>
    );
};
