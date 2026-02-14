export const Input = ({ label, error, className = '', ...props }) => {
    return (
        <div className="mb-4">
            {label && (
                <label className="block text-gia-gray-dark font-medium mb-2">
                    {label}
                </label>
            )}
            <input
                className={`input-field ${error ? 'border-gia-accent-error' : ''} ${className}`}
                {...props}
            />
            {error && (
                <p className="text-gia-accent-error text-sm mt-1">{error}</p>
            )}
        </div>
    );
};
