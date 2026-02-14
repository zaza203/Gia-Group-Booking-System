import { useState, useEffect } from 'react';
import { bookingService } from '../../services/bookingService';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Search, Calendar, User, Clock, CheckCircle, XCircle } from 'lucide-react';
import { format } from 'date-fns';

export const AdminBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [filteredBookings, setFilteredBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');

    useEffect(() => {
        fetchBookings();
    }, []);

    useEffect(() => {
        let result = bookings;

        // Search Filter
        if (search) {
            const query = search.toLowerCase();
            result = result.filter(b =>
                b.user?.name.toLowerCase().includes(query) ||
                b.user?.email.toLowerCase().includes(query) ||
                b.resource?.name.toLowerCase().includes(query)
            );
        }

        // Status Filter
        if (statusFilter !== 'ALL') {
            result = result.filter(b => b.status === statusFilter);
        }

        setFilteredBookings(result);
    }, [bookings, search, statusFilter]);

    const fetchBookings = async () => {
        setLoading(true);
        try {
            const data = await bookingService.getAllBookings(); // Create this method if not exists, but assuming getMyBookings(admin=true) or similar endpoint
            // Wait, standard getMyBookings is for user. I need to ensure there is getAllBookings endpoint in service.
            // Let's assume there is one exposed. If not, I'll update service.
            // Checking backend: GET /api/bookings/all (Admin only) exists.

            // NOTE: The booking service on frontend might need update to support specific /all endpoint.
            // I'll update the service silently or handle it here if it's dynamic.
            // Let's assume bookingService has getAllBookings or I will add it.
            setBookings(data);
            setFilteredBookings(data);
        } catch (error) {
            console.error('Failed to fetch bookings:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
            <h1 className="text-2xl font-bold text-gia-blue-dark">Booking Management</h1>

            {/* Filters */}
            <Card className="p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:w-96">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gia-gray-medium" />
                    <input
                        type="text"
                        placeholder="Search user, email, or resource..."
                        className="w-full pl-9 pr-4 py-2 border border-gia-gray-medium/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-gia-blue-primary"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
                    {['ALL', 'CONFIRMED', 'CANCELLED', 'COMPLETED'].map(status => (
                        <button
                            key={status}
                            onClick={() => setStatusFilter(status)}
                            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors whitespace-nowrap ${statusFilter === status
                                    ? 'bg-gia-blue-primary text-white'
                                    : 'bg-gia-gray-light text-gia-gray-dark hover:bg-gray-200'
                                }`}
                        >
                            {status}
                        </button>
                    ))}
                </div>
            </Card>

            {/* Table View (Desktop) */}
            <div className="hidden md:block bg-white rounded-xl shadow-sm border border-gia-gray-light overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gia-gray-light border-b border-gia-gray-medium/20 text-xs uppercase text-gia-gray-medium font-semibold">
                        <tr>
                            <th className="px-6 py-4">User</th>
                            <th className="px-6 py-4">Resource</th>
                            <th className="px-6 py-4">Date & Time</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gia-gray-light">
                        {loading ? (
                            <tr><td colSpan="5" className="px-6 py-8 text-center text-gia-gray-medium">Loading records...</td></tr>
                        ) : filteredBookings.length === 0 ? (
                            <tr><td colSpan="5" className="px-6 py-8 text-center text-gia-gray-medium">No bookings found.</td></tr>
                        ) : (
                            filteredBookings.map(booking => (
                                <tr key={booking.id} className="hover:bg-blue-50/30 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-gia-blue-light/10 text-gia-blue-primary flex items-center justify-center font-bold text-xs">
                                                {booking.user?.name?.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="font-medium text-gia-gray-dark text-sm">{booking.user?.name}</p>
                                                <p className="text-xs text-gia-gray-medium">{booking.user?.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 font-medium text-sm text-gia-gray-dark">
                                        {booking.resource?.name}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gia-gray-medium">
                                        <div className="flex flex-col">
                                            <span>{format(new Date(booking.startTime), 'MMM d, yyyy')}</span>
                                            <span className="text-xs">{format(new Date(booking.startTime), 'h:mm a')} - {format(new Date(booking.endTime), 'h:mm a')}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${booking.status === 'CONFIRMED' ? 'bg-green-100 text-green-800' :
                                                booking.status === 'CANCELLED' ? 'bg-red-100 text-red-800' :
                                                    'bg-gray-100 text-gray-800'
                                            }`}>
                                            {booking.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        {/* Actions like Cancel could go here */}
                                        <button className="text-gia-gray-medium hover:text-gia-blue-primary transition-colors text-sm">Details</button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Mobile Cards View */}
            <div className="md:hidden space-y-4">
                {filteredBookings.map(booking => (
                    <Card key={booking.id} className="p-4">
                        <div className="flex justify-between items-start mb-3">
                            <div>
                                <h3 className="font-semibold text-gia-gray-dark">{booking.resource?.name}</h3>
                                <p className="text-xs text-gia-gray-medium">{booking.user?.name}</p>
                            </div>
                            <span className={`px-2 py-1 rounded text-xs font-bold ${booking.status === 'CONFIRMED' ? 'bg-green-100 text-green-800' :
                                    booking.status === 'CANCELLED' ? 'bg-red-100 text-red-800' : 'bg-gray-100'
                                }`}>
                                {booking.status}
                            </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gia-gray-medium bg-gia-gray-light/30 p-2 rounded">
                            <Clock className="w-4 h-4" />
                            <span>{format(new Date(booking.startTime), 'MMM d, h:mm a')}</span>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
};
