import { useState, useEffect } from 'react';
import { bookingService } from '../services/bookingService';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Calendar, Clock, MapPin, Search, AlertCircle, XCircle } from 'lucide-react';
import { format } from 'date-fns';

export const MyBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('upcoming'); // 'upcoming' or 'past'
    const [cancelModal, setCancelModal] = useState({ open: false, bookingId: null });

    useEffect(() => {
        fetchBookings();
    }, [filter]);

    const fetchBookings = async () => {
        setLoading(true);
        try {
            // In a real app we might paginate or filter API side more extensively
            const allBookings = await bookingService.getMyBookings();

            const now = new Date();
            const filtered = allBookings.filter(b => {
                const start = new Date(b.startTime);
                return filter === 'upcoming' ? start >= now : start < now;
            });

            // Sort: Upcoming -> Ascending date, Past -> Descending date
            filtered.sort((a, b) => {
                const dateA = new Date(a.startTime);
                const dateB = new Date(b.startTime);
                return filter === 'upcoming' ? dateA - dateB : dateB - dateA;
            });

            setBookings(filtered);
        } catch (error) {
            console.error('Failed to fetch bookings:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCancelBooking = async () => {
        if (!cancelModal.bookingId) return;

        try {
            await bookingService.cancelBooking(cancelModal.bookingId);
            setCancelModal({ open: false, bookingId: null });
            fetchBookings(); // Refresh list
        } catch (error) {
            console.error('Failed to cancel booking:', error);
            alert('Failed to cancel booking. Please try again.');
        }
    };

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto min-h-screen">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-gia-blue-dark">My Bookings</h1>
                    <p className="text-gia-gray-medium">Manage your scheduled resources</p>
                </div>

                <div className="flex bg-white rounded-lg p-1 border border-gia-gray-light shadow-sm">
                    <button
                        onClick={() => setFilter('upcoming')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${filter === 'upcoming'
                                ? 'bg-gia-blue-primary text-white shadow-sm'
                                : 'text-gia-gray-medium hover:text-gia-gray-dark'
                            }`}
                    >
                        Upcoming
                    </button>
                    <button
                        onClick={() => setFilter('past')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${filter === 'past'
                                ? 'bg-gia-blue-primary text-white shadow-sm'
                                : 'text-gia-gray-medium hover:text-gia-gray-dark'
                            }`}
                    >
                        Past History
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-24 bg-white rounded-xl animate-pulse"></div>
                    ))}
                </div>
            ) : bookings.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-xl border border-dashed border-gia-gray-medium/30">
                    <Calendar className="w-12 h-12 text-gia-gray-medium mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gia-gray-dark">No {filter} bookings found</h3>
                    <p className="text-gia-gray-medium mb-6">
                        {filter === 'upcoming' ? "You don't have any upcoming bookings." : "You haven't made any bookings in the past."}
                    </p>
                    {filter === 'upcoming' && (
                        <Button onClick={() => window.location.href = '/resources'}>
                            Book a Resource
                        </Button>
                    )}
                </div>
            ) : (
                <div className="space-y-4">
                    {bookings.map((booking) => (
                        <div
                            key={booking.id}
                            className="bg-white p-5 rounded-2xl border border-gia-gray-light hover:shadow-md transition-shadow flex flex-col md:flex-row gap-4 justify-between"
                        >
                            <div className="flex items-start gap-4">
                                <div className={`p-3 rounded-xl ${booking.status === 'CANCELLED' ? 'bg-red-50 text-red-500' : 'bg-gia-blue-light/10 text-gia-blue-primary'
                                    }`}>
                                    <Calendar className="w-6 h-6" />
                                </div>

                                <div>
                                    <h3 className={`font-bold text-lg ${booking.status === 'CANCELLED' ? 'text-gray-400 line-through' : 'text-gia-gray-dark'}`}>
                                        {booking.resource.name}
                                    </h3>

                                    <div className="flex flex-wrap gap-4 mt-2 text-sm text-gia-gray-medium">
                                        <div className="flex items-center gap-1">
                                            <Calendar className="w-4 h-4" />
                                            {format(new Date(booking.startTime), 'EEEE, MMMM d, yyyy')}
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Clock className="w-4 h-4" />
                                            {format(new Date(booking.startTime), 'h:mm a')} - {format(new Date(booking.endTime), 'h:mm a')}
                                        </div>
                                    </div>

                                    {booking.resource.location && (
                                        <div className="flex items-center gap-1 text-sm text-gia-gray-medium mt-1">
                                            <MapPin className="w-4 h-4" />
                                            {booking.resource.location}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center justify-between md:justify-end gap-4 border-t md:border-t-0 pt-4 md:pt-0 mt-2 md:mt-0">
                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${booking.status === 'CONFIRMED'
                                        ? 'bg-gia-accent-success/10 text-gia-accent-success'
                                        : booking.status === 'CANCELLED'
                                            ? 'bg-red-50 text-red-500'
                                            : 'bg-yellow-50 text-yellow-600'
                                    }`}>
                                    {booking.status}
                                </span>

                                {filter === 'upcoming' && booking.status !== 'CANCELLED' && (
                                    <Button
                                        variant="danger"
                                        className="gap-2 text-sm py-2"
                                        onClick={() => setCancelModal({ open: true, bookingId: booking.id })}
                                    >
                                        Cancel
                                    </Button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Cancel Confirmation Modal */}
            <Modal
                isOpen={cancelModal.open}
                onClose={() => setCancelModal({ open: false, bookingId: null })}
                title="Cancel Booking"
            >
                <div className="space-y-4">
                    <div className="flex items-center gap-3 text-amber-600 bg-amber-50 p-4 rounded-lg">
                        <AlertCircle className="w-6 h-6 flex-shrink-0" />
                        <p className="text-sm">Are you sure you want to cancel this booking? This action cannot be undone.</p>
                    </div>

                    <div className="flex gap-3 justify-end mt-6">
                        <Button
                            variant="secondary"
                            onClick={() => setCancelModal({ open: false, bookingId: null })}
                        >
                            Keep Booking
                        </Button>
                        <Button
                            variant="danger"
                            onClick={handleCancelBooking}
                        >
                            Yes, Cancel Booking
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};
