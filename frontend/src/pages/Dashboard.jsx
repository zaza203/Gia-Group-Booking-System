import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { bookingService } from '../services/bookingService';
import { resourceService } from '../services/resourceService';
import { useAuth } from '../contexts/AuthContext';
import { Calendar, Layers, MapPin, Clock, ArrowRight, User, Users } from 'lucide-react';

export const Dashboard = () => {
    const [upcomingBookings, setUpcomingBookings] = useState([]);
    const [resources, setResources] = useState([]);
    const [stats, setStats] = useState({ totalBookings: 0, totalResources: 0 });
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [bookingsData, resourcesData] = await Promise.all([
                bookingService.getMyBookings({ upcoming: 'true' }),
                resourceService.getAllResources({ isActive: 'true' }),
            ]);

            setUpcomingBookings(bookingsData);
            setResources(resourcesData.slice(0, 20)); // Limit to 20
            setStats({
                totalBookings: bookingsData.length,
                totalResources: resourcesData.length,
            });
        } catch (error) {
            console.error('Failed to fetch dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good morning';
        if (hour < 18) return 'Good afternoon';
        return 'Good evening';
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gia-blue-primary"></div>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-10">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gia-blue-dark">
                    {getGreeting()}, {user?.name?.split(' ')[0] || 'User'}
                </h1>
                <p className="text-gia-gray-medium text-lg mt-1">Manage your desk, room, or vehicle bookings.</p>
            </div>

            {/* Navigation Cards Stack */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Link to="/resources?filter=recent" className="group p-8 bg-white rounded-3xl border border-gia-gray-light hover:shadow-xl transition-all flex items-center justify-between">
                    <div className="flex items-center gap-6">
                        <div className="p-5 bg-gia-blue-light/10 rounded-2xl text-gia-blue-primary group-hover:bg-gia-blue-primary group-hover:text-white transition-colors">
                            <Clock className="w-10 h-10" />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-gia-blue-dark">Recently Viewed</h3>
                            <p className="text-gia-gray-medium">Jump back into your recent searches</p>
                        </div>
                    </div>
                    <div className="w-12 h-12 rounded-full border border-gia-gray-light flex items-center justify-center group-hover:bg-gia-blue-primary group-hover:border-gia-blue-primary transition-all">
                        <ArrowRight className="w-6 h-6 text-gia-gray-medium group-hover:text-white transform group-hover:translate-x-1 transition-all" />
                    </div>
                </Link>

                <Link to="/my-bookings" className="group p-8 bg-white rounded-3xl border border-gia-gray-light hover:shadow-xl transition-all flex items-center justify-between">
                    <div className="flex items-center gap-6">
                        <div className="p-5 bg-gia-accent-success/10 rounded-2xl text-gia-accent-success group-hover:bg-gia-accent-success group-hover:text-white transition-colors">
                            <Calendar className="w-10 h-10" />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-gia-blue-dark">My Bookings</h3>
                            <p className="text-gia-gray-medium">Manage your {stats.totalBookings} active bookings</p>
                        </div>
                    </div>
                    <div className="w-12 h-12 rounded-full border border-gia-gray-light flex items-center justify-center group-hover:bg-gia-accent-success group-hover:border-gia-accent-success transition-all">
                        <ArrowRight className="w-6 h-6 text-gia-gray-medium group-hover:text-white transform group-hover:translate-x-1 transition-all" />
                    </div>
                </Link>
            </div>

            {/* Resource List Section */}
            <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-gia-gray-light pb-4">
                    <h2 className="text-2xl font-bold text-gia-blue-dark flex items-center gap-3">
                        <Layers className="w-6 h-6 text-gia-blue-primary" /> Available Resources
                    </h2>
                    <span className="text-gia-gray-medium font-medium">{resources.length} of {stats.totalResources} available</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {resources.length === 0 ? (
                        <div className="col-span-full bg-white rounded-3xl p-16 text-center border border-dashed border-gia-gray-medium/30">
                            <Layers className="w-16 h-16 text-gia-gray-medium/50 mx-auto mb-4" />
                            <h3 className="text-xl font-medium text-gia-gray-dark">No resources available</h3>
                            <p className="text-gia-gray-medium">All resources are currently booked or inactive.</p>
                        </div>
                    ) : (
                        resources.map((resource) => (
                            <Link key={resource.id} to={`/resources/${resource.id}`} className="group h-full">
                                <div className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gia-gray-light overflow-hidden h-full flex flex-col">
                                    <div className="relative h-44 overflow-hidden">
                                        <div className="absolute inset-0 bg-gia-blue-dark/5 group-hover:bg-transparent transition-colors z-10" />
                                        <img
                                            src={resource.imageUrl || 'https://via.placeholder.com/400x300'}
                                            alt={resource.name}
                                            className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                                        />
                                        <div className="absolute top-3 right-3 z-20">
                                            <span className="px-3 py-1 bg-white/95 backdrop-blur-sm text-[10px] font-black text-gia-blue-primary rounded-lg shadow-sm uppercase tracking-widest border border-gia-blue-primary/10">
                                                {resource.type === 'MEETING_ROOM' ? 'Room' : 'Vehicle'}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="p-5 flex-1 flex flex-col">
                                        <h3 className="text-lg font-bold text-gia-blue-dark group-hover:text-gia-blue-primary transition-colors mb-2 truncate">
                                            {resource.name}
                                        </h3>
                                        <div className="space-y-2 mb-4 flex-1">
                                            <div className="flex items-center gap-2 text-sm text-gia-gray-medium">
                                                <MapPin className="w-4 h-4 text-gia-blue-light" />
                                                <span className="truncate">{resource.location}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-sm text-gia-gray-medium">
                                                <Users className="w-4 h-4 text-gia-blue-light" />
                                                <span>Capacity: {resource.capacity}</span>
                                            </div>
                                        </div>
                                        <div className="pt-4 border-t border-gia-gray-light flex items-center justify-between">
                                            <span className="text-[10px] font-bold text-gia-accent-success bg-gia-accent-success/10 px-2 py-1 rounded-md uppercase tracking-tighter italic">Instant Book</span>
                                            <ArrowRight className="w-5 h-5 text-gia-blue-primary transform group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))
                    )}
                </div>

                {/* View More Button */}
                <div className="pt-6 flex justify-center">
                    <Link to="/resources">
                        <button className="px-10 py-4 bg-gia-blue-dark text-white rounded-2xl font-bold hover:bg-gia-blue-primary transition-all shadow-lg shadow-gia-blue-dark/20 flex items-center gap-3">
                            View More Resources <ArrowRight className="w-5 h-5" />
                        </button>
                    </Link>
                </div>
            </div>
        </div>
    );
};
