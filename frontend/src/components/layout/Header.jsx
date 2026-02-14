import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/Button';

export const Header = () => {
    const { user, logout, isAdmin } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <header className="bg-white shadow-md sticky top-0 z-40">
            <div className="container mx-auto px-4 py-4">
                <div className="flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-2">
                        <div className="text-2xl font-bold text-gia-blue-primary">
                            GIA <span className="text-gia-gray-dark">Booking</span>
                        </div>
                    </Link>

                    <nav className="hidden md:flex items-center gap-6">
                        <Link
                            to="/"
                            className="text-gia-gray-dark hover:text-gia-blue-primary transition-colors"
                        >
                            Dashboard
                        </Link>
                        <Link
                            to="/resources"
                            className="text-gia-gray-dark hover:text-gia-blue-primary transition-colors"
                        >
                            Resources
                        </Link>
                        <Link
                            to="/my-bookings"
                            className="text-gia-gray-dark hover:text-gia-blue-primary transition-colors"
                        >
                            My Bookings
                        </Link>
                        {isAdmin() && (
                            <Link
                                to="/admin"
                                className="text-gia-blue-primary hover:text-gia-blue-dark font-semibold transition-colors"
                            >
                                Admin Panel
                            </Link>
                        )}
                    </nav>

                    <div className="flex items-center gap-4">
                        <span className="text-gia-gray-dark hidden sm:block">
                            {user?.name}
                        </span>
                        <Button variant="secondary" onClick={handleLogout}>
                            Logout
                        </Button>
                    </div>
                </div>
            </div>
        </header>
    );
};
