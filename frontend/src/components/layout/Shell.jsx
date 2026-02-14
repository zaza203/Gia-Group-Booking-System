import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Menu, X, Home, LayoutDashboard, Calendar, Settings, LogOut, Bell, User as UserIcon } from 'lucide-react';
import api from '../../services/api';

export const Shell = ({ children }) => {
    const { user, logout, isAdmin } = useAuth();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        if (user) {
            fetchNotifications();
        }
    }, [user]);

    const fetchNotifications = async () => {
        try {
            const res = await api.get('/notifications');
            setNotifications(res.data.notifications || []);
        } catch (err) {
            console.error("Failed to fetch notifications");
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isActive = (path) => {
        // Strict match for root dashboard and admin overview
        if (path === '/') return location.pathname === '/';
        if (path === '/admin') return location.pathname === '/admin';

        // Prefix match for other routes
        return location.pathname.startsWith(path);
    };

    const isAdminRoute = location.pathname.startsWith('/admin');

    // Define menus separately
    const userMenu = [
        { label: 'Dashboard', path: '/', icon: Home },
        { label: 'Resources', path: '/resources', icon: LayoutDashboard },
        { label: 'My Bookings', path: '/my-bookings', icon: Calendar },
    ];

    const adminMenu = [
        { label: 'Overview', path: '/admin', icon: LayoutDashboard },
        { label: 'Resources', path: '/admin/resources', icon: Settings },
        { label: 'All Bookings', path: '/admin/bookings', icon: Calendar },
    ];

    // Decide which menu to show
    const menuItems = isAdmin() && isAdminRoute ? adminMenu : userMenu;

    return (
        <div className="min-h-screen bg-gia-bg-light flex">
            {/* Desktop Sidebar */}
            <aside className="hidden md:flex flex-col w-64 bg-white border-r border-gia-gray-light fixed h-full z-30">
                <div className="p-6 border-b border-gia-gray-light">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gia-blue-primary rounded-lg flex items-center justify-center">
                            <span className="text-white font-bold text-xl">G</span>
                        </div>
                        <span className="text-xl font-bold text-gia-blue-dark tracking-tight">GIA Group</span>
                    </div>
                </div>

                <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
                    {/* Main Navigation */}
                    {menuItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${isActive(item.path)
                                    ? 'bg-gia-blue-primary text-white shadow-md shadow-gia-blue-primary/30'
                                    : 'text-gia-gray-dark hover:bg-gia-gray-light'
                                }`}
                        >
                            <item.icon className="w-5 h-5" />
                            {item.label}
                        </Link>
                    ))}

                    {/* Admin/User Switcher */}
                    {isAdmin() && (
                        <div className="pt-4 mt-4 border-t border-gia-gray-light">
                            <p className="px-4 text-xs font-semibold text-gia-gray-medium uppercase tracking-wider mb-2">
                                {isAdminRoute ? 'Switch to' : 'Admin'}
                            </p>
                            <Link
                                to={isAdminRoute ? '/' : '/admin'}
                                className="flex items-center gap-3 px-4 py-3 rounded-xl text-gia-blue-dark hover:bg-gia-blue-light/10 font-bold transition-colors"
                            >
                                {isAdminRoute ? (
                                    <>
                                        <Home className="w-5 h-5" /> User App
                                    </>
                                ) : (
                                    <>
                                        <Settings className="w-5 h-5" /> Admin Panel
                                    </>
                                )}
                            </Link>
                        </div>
                    )}
                </nav>

                <div className="p-4 border-t border-gia-gray-light">
                    <div className="flex items-center gap-3 px-4 py-3">
                        <div className="w-10 h-10 rounded-full bg-gia-gray-light flex items-center justify-center text-gia-blue-primary font-bold">
                            {user?.name?.charAt(0) || 'U'}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-gia-gray-dark truncate">{user?.name}</p>
                            <p className="text-xs text-gia-gray-medium truncate">{user?.email}</p>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="w-full mt-2 flex items-center gap-2 justify-center px-4 py-2 text-sm text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                        <LogOut className="w-4 h-4" /> Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 md:ml-64 flex flex-col min-h-screen relative">
                {/* Mobile Header */}
                <header className="md:hidden bg-white border-b border-gia-gray-light p-4 sticky top-0 z-40 flex justify-between items-center shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gia-blue-primary rounded-lg flex items-center justify-center">
                            <span className="text-white font-bold text-lg">G</span>
                        </div>
                        <span className="font-bold text-gia-blue-dark">GIA Group</span>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setShowNotifications(!showNotifications)}
                            className="relative p-2 text-gia-gray-dark hover:bg-gia-gray-light rounded-full"
                        >
                            <Bell className="w-6 h-6" />
                            {notifications.some(n => !n.isRead) && (
                                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
                            )}
                        </button>
                        <button onClick={() => setIsMobileMenuOpen(true)}>
                            <Menu className="w-6 h-6 text-gia-gray-dark" />
                        </button>
                    </div>
                </header>

                {/* Desktop Header for Notifications */}
                <header className="hidden md:flex justify-end items-center p-4 bg-white/50 backdrop-blur-sm sticky top-0 z-20 border-b border-gia-gray-light/50">
                    <div className="relative">
                        <button
                            onClick={() => setShowNotifications(!showNotifications)}
                            className="p-2 text-gia-gray-medium hover:text-gia-blue-primary hover:bg-gia-blue-light/10 rounded-full transition-colors relative"
                        >
                            <Bell className="w-5 h-5" />
                            {notifications.some(n => !n.isRead) && (
                                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                            )}
                        </button>

                        {/* Notifications Dropdown */}
                        {showNotifications && (
                            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gia-gray-light overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
                                <div className="p-3 border-b border-gia-gray-light flex justify-between items-center bg-gray-50">
                                    <h3 className="font-bold text-sm text-gia-blue-dark">Notifications</h3>
                                    <button onClick={() => setShowNotifications(false)}><X className="w-4 h-4 text-gray-400" /></button>
                                </div>
                                <div className="max-h-80 overflow-y-auto">
                                    {notifications.length === 0 ? (
                                        <div className="p-8 text-center text-gray-400 text-sm">No notifications</div>
                                    ) : (
                                        notifications.map(notif => (
                                            <div key={notif.id} className={`p-4 border-b border-gia-gray-light/50 hover:bg-gray-50 transition-colors ${!notif.isRead ? 'bg-blue-50/50' : ''}`}>
                                                <h4 className="font-semibold text-sm text-gia-gray-dark">{notif.title}</h4>
                                                <p className="text-xs text-gia-gray-medium mt-1">{notif.message}</p>
                                                <span className="text-[10px] text-gray-400 mt-2 block">{new Date(notif.createdAt).toLocaleString()}</span>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </header>

                {/* Mobile Notification Dropdown Overlay */}
                {showNotifications && (
                    <div className="md:hidden fixed inset-0 z-50 bg-black/50" onClick={() => setShowNotifications(false)}>
                        <div className="absolute top-16 right-4 left-4 bg-white rounded-xl shadow-2xl max-h-[60vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                            <div className="p-4 border-b border-gia-gray-light flex justify-between items-center bg-gray-50 sticky top-0">
                                <h3 className="font-bold text-gia-blue-dark">Notifications</h3>
                                <button onClick={() => setShowNotifications(false)}><X className="w-5 h-5 text-gray-500" /></button>
                            </div>
                            <div>
                                {notifications.length === 0 ? (
                                    <div className="p-8 text-center text-gray-400">No notifications</div>
                                ) : (
                                    notifications.map(notif => (
                                        <div key={notif.id} className={`p-4 border-b border-gia-gray-light ${!notif.isRead ? 'bg-blue-50/50' : ''}`}>
                                            <h4 className="font-bold text-sm text-gia-gray-dark">{notif.title}</h4>
                                            <p className="text-sm text-gia-gray-medium mt-1">{notif.message}</p>
                                            <span className="text-xs text-gray-400 mt-2 block">{new Date(notif.createdAt).toLocaleString()}</span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                )}

                <div className="flex-1 overflow-x-hidden">
                    {children}
                </div>
            </main>

            {/* Mobile Menu Overlay */}
            {isMobileMenuOpen && (
                <div className="fixed inset-0 z-50 bg-black/50 md:hidden" onClick={() => setIsMobileMenuOpen(false)}>
                    <div className="absolute right-0 top-0 bottom-0 w-64 bg-white p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-8">
                            <span className="text-xl font-bold text-gia-blue-dark">Menu</span>
                            <button onClick={() => setIsMobileMenuOpen(false)}>
                                <X className="w-6 h-6 text-gia-gray-dark" />
                            </button>
                        </div>
                        <nav className="space-y-4">
                            {menuItems.map((item) => (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium ${isActive(item.path)
                                            ? 'bg-gia-blue-primary text-white'
                                            : 'text-gia-gray-dark hover:bg-gia-gray-light'
                                        }`}
                                >
                                    <item.icon className="w-5 h-5" />
                                    {item.label}
                                </Link>
                            ))}

                            {isAdmin() && (
                                <div className="pt-4 mt-4 border-t border-gia-gray-light">
                                    <Link
                                        to={isAdminRoute ? '/' : '/admin'}
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className="flex items-center gap-3 px-4 py-3 rounded-xl text-gia-blue-dark hover:bg-gia-blue-light/10 font-bold transition-colors"
                                    >
                                        {isAdminRoute ? (
                                            <>
                                                <Home className="w-5 h-5" /> Switch to User App
                                            </>
                                        ) : (
                                            <>
                                                <Settings className="w-5 h-5" /> Switch to Admin Panel
                                            </>
                                        )}
                                    </Link>
                                </div>
                            )}

                            <button
                                onClick={handleLogout}
                                className="w-full flex items-center gap-3 px-4 py-3 text-red-500 font-medium hover:bg-red-50 rounded-xl"
                            >
                                <LogOut className="w-5 h-5" /> Logout
                            </button>
                        </nav>
                    </div>
                </div>
            )}
        </div>
    );
};
