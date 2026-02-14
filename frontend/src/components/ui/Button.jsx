export const Button = ({ children, variant = 'primary', className = '', ...props }) => {
    const baseClasses = 'px-6 py-3 rounded-gia font-semibold transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed';

    const variants = {
        primary: 'bg-gia-blue-primary text-white hover:bg-gia-blue-dark',
        secondary: 'bg-gia-gray-medium text-white hover:bg-gia-gray-dark',
        outline: 'border-2 border-gia-blue-primary text-gia-blue-primary hover:bg-gia-blue-primary hover:text-white',
        danger: 'bg-gia-accent-error text-white hover:bg-red-700',
    };

    return (
        <button
            className={`${baseClasses} ${variants[variant]} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
};
