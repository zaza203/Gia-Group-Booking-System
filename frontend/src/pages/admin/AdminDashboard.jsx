import { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { bookingService } from '../../services/bookingService';
import { resourceService } from '../../services/resourceService';
import { Calendar, Users, Layers, TrendingUp, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export const AdminDashboard = () => {
    const [stats, setStats] = useState({
        totalBookings: 0,
        totalResources: 0,
        activeBookings: 0
    });
    const [recentBookings, setRecentBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAdminData();
    }, []);

    const fetchAdminData = async () => {
        try {
            const [allBookings, allResources] = await Promise.all([
                bookingService.getAllBookings(), // Admin gets ALL bookings
                resourceService.getAllResources()
            ]);

            const active = allBookings.filter(b => b.status === 'CONFIRMED' && new Date(b.endTime) > new Date()).length;

            setStats({
                totalBookings: allBookings.length,
                totalResources: allResources.length,
                activeBookings: active
            });

            // Sort by recency and take top 5
            const sorted = [...allBookings].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            setRecentBookings(sorted.slice(0, 5));

        } catch (error) {
            console.error('Failed to fetch admin data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="p-8 text-center text-gia-gray-medium">Loading admin dashboard...</div>;
    }

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gia-blue-dark">System Overview</h1>
                    <p className="text-gia-gray-medium">System status and management dashboard</p>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="flex items-center gap-4 p-6 border-l-4 border-l-gia-blue-primary">
                    <div className="p-3 bg-gia-blue-light/10 text-gia-blue-primary rounded-xl">
                        <Layers className="w-8 h-8" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gia-gray-medium">Total Resources</p>
                        <h3 className="text-3xl font-bold text-gia-blue-dark">{stats.totalResources}</h3>
                    </div>
                </Card>

                <Card className="flex items-center gap-4 p-6 border-l-4 border-l-gia-accent-success">
                    <div className="p-3 bg-gia-accent-success/10 text-gia-accent-success rounded-xl">
                        <TrendingUp className="w-8 h-8" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gia-gray-medium">Active Bookings</p>
                        <h3 className="text-3xl font-bold text-gia-blue-dark">{stats.activeBookings}</h3>
                    </div>
                </Card>

                <Card className="flex items-center gap-4 p-6 border-l-4 border-l-orange-500">
                    <div className="p-3 bg-orange-50 text-orange-500 rounded-xl">
                        <Calendar className="w-8 h-8" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gia-gray-medium">Total Bookings</p>
                        <h3 className="text-3xl font-bold text-gia-blue-dark">{stats.totalBookings}</h3>
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Quick Actions */}
                <Card className="p-6 h-fit">
                    <h3 className="text-lg font-bold text-gia-blue-dark mb-4">Quick Actions</h3>
                    <div className="space-y-3">
                        <Link to="/admin/resources" className="block w-full text-center py-3 px-4 bg-gia-blue-primary hover:bg-gia-blue-dark text-white rounded-lg transition-colors font-medium">
                            Manage Resources
                        </Link>
                        <Link to="/admin/bookings" className="block w-full text-center py-3 px-4 bg-white border border-gia-gray-medium hover:bg-gia-gray-light text-gia-gray-dark rounded-lg transition-colors font-medium">
                            View All Bookings
                        </Link>
                    </div>
                </Card>

                {/* Recent Activity Feed */}
                <Card className="p-6">
                    <h3 className="text-lg font-bold text-gia-blue-dark mb-4">Recent Bookings</h3>
                    <div className="space-y-4">
                        {recentBookings.length === 0 ? (
                            <p className="text-gia-gray-medium text-center py-4">No recent activity.</p>
                        ) : (
                            recentBookings.map(booking => (
                                <div key={booking.id} className="flex items-start gap-3 border-b border-gia-gray-light pb-3 last:border-0 last:pb-0">
                                    <div className="w-8 h-8 rounded-full bg-gia-gray-light flex items-center justify-center text-xs font-bold text-gia-gray-dark flex-shrink-0">
                                        {booking.user?.name?.charAt(0) || 'U'}
                                    </div>
                                    <div>
                                        <p className="text-sm text-gia-gray-dark">
                                            <span className="font-semibold">{booking.user?.name}</span> booked <span className="font-medium text-gia-blue-primary">{booking.resource?.name}</span>
                                        </p>
                                        <p className="text-xs text-gia-gray-medium mt-1">
                                            {new Date(booking.createdAt).toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                            ))
                        )}
                        <Link to="/admin/bookings" className="block text-center text-sm text-gia-blue-primary hover:underline mt-4">
                            View All Activity
                        </Link>
                    </div>
                </Card>
            </div>
        </div>
    );
};
