import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { resourceService } from '../services/resourceService';
import { bookingService } from '../services/bookingService';
import { useAuth } from '../contexts/AuthContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Calendar, MapPin, Users, Clock, Info, CheckCircle, CreditCard } from 'lucide-react';
import { addMinutes } from 'date-fns';

export const ResourceDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();
    const [resource, setResource] = useState(null);
    const [loading, setLoading] = useState(true);
    const [bookingModal, setBookingModal] = useState(false);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedTime, setSelectedTime] = useState('');
    const [duration] = useState(30); // Default 30 mins
    const [notes, setNotes] = useState('');
    const [bookingInProgress, setBookingInProgress] = useState(false);

    // Time slots generation simple logic
    const timeSlots = [];
    for (let i = 8; i < 20; i++) {
        timeSlots.push({ label: `${i}:00`, value: `${i}:00` });
        timeSlots.push({ label: `${i}:30`, value: `${i}:30` });
    }

    useEffect(() => {
        fetchResource();

        // Add to Recently Viewed
        if (id) {
            const recent = JSON.parse(localStorage.getItem('recentlyViewed') || '[]');
            const updated = [id, ...recent.filter(itemId => itemId !== id)].slice(0, 10);
            localStorage.setItem('recentlyViewed', JSON.stringify(updated));
        }
    }, [id]);

    const fetchResource = async () => {
        try {
            const data = await resourceService.getResourceById(id);
            setResource(data);
        } catch (error) {
            console.error('Failed to fetch resource:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleBooking = async (e) => {
        e.preventDefault();
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }

        if (!selectedDate || !selectedTime) {
            alert('Please select date and time');
            return;
        }

        setBookingInProgress(true);

        try {
            const [hours, minutes] = selectedTime.split(':').map(Number);
            const startTime = new Date(selectedDate);
            startTime.setHours(hours, minutes, 0, 0);

            const endTime = addMinutes(startTime, duration);

            await bookingService.createBooking({
                resourceId: resource.id,
                startTime: startTime.toISOString(),
                endTime: endTime.toISOString(),
                notes
            });

            setBookingModal(false);
            alert('Booking confirmed! Notification sent.');
            navigate('/my-bookings');
        } catch (error) {
            console.error('Booking failed:', error);
            const errorMessage = error.response?.data?.error || 'Booking failed. Please try again.';
            alert(`Error: ${errorMessage}`);
        } finally {
            setBookingInProgress(false);
        }
    };

    if (loading) return <div className="p-8 text-center">Loading...</div>;
    if (!resource) return <div className="p-8 text-center">Resource not found</div>;

    return (
        <div className="max-w-7xl mx-auto pb-12">
            {/* Hero Section */}
            <div className="relative h-64 md:h-96 w-full">
                <img
                    src={resource.imageUrl || 'https://via.placeholder.com/1200x600'}
                    alt={resource.name}
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end">
                    <div className="p-6 md:p-12 text-white w-full">
                        <span className="bg-gia-blue-primary px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2 inline-block">
                            {resource.type.replace('_', ' ')}
                        </span>
                        <h1 className="text-3xl md:text-5xl font-bold mb-2">{resource.name}</h1>
                        <p className="flex items-center gap-2 text-gray-200">
                            <MapPin className="w-5 h-5" /> {resource.location}
                        </p>
                    </div>
                </div>
            </div>

            <div className="p-6 md:p-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
                <div className="lg:col-span-2 space-y-8">
                    <section>
                        <h2 className="text-2xl font-bold text-gia-blue-dark mb-4">About this {resource.type === 'VEHICLE' ? 'Vehicle' : 'Room'}</h2>
                        <p className="text-gia-gray-dark leading-relaxed">
                            {resource.description || "No description available for this resource. It maintains GIA Group's high standards of quality."}
                        </p>
                    </section>

                    <section className="grid grid-cols-2 gap-6">
                        <div className="bg-gia-gray-light/30 p-6 rounded-2xl border border-gia-gray-light">
                            <div className="flex items-center gap-3 mb-2 text-gia-blue-primary">
                                <Users className="w-6 h-6" />
                                <span className="font-bold">Capacity</span>
                            </div>
                            <p className="text-xl font-semibold text-gia-gray-dark">{resource.capacity} People</p>
                        </div>
                        <div className="bg-gia-gray-light/30 p-6 rounded-2xl border border-gia-gray-light">
                            <div className="flex items-center gap-3 mb-2 text-gia-blue-primary">
                                <Clock className="w-6 h-6" />
                                <span className="font-bold">Availability</span>
                            </div>
                            <p className="text-xl font-semibold text-gia-gray-dark">8:00 AM - 8:00 PM</p>
                        </div>
                    </section>
                </div>

                <div className="lg:col-span-1">
                    <Card className="p-6 sticky top-24 shadow-xl border-t-4 border-t-gia-blue-primary">
                        <h3 className="text-xl font-bold text-gia-blue-dark mb-6">Book Now</h3>

                        <div className="space-y-4">
                            <div className="flex items-center justify-between text-sm py-2 border-b border-gia-gray-light">
                                <span className="text-gia-gray-medium">Status</span>
                                <span className="flex items-center gap-1 text-green-600 font-bold">
                                    <CheckCircle className="w-4 h-4" /> Available
                                </span>
                            </div>

                            <Button
                                className="w-full py-4 text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all"
                                onClick={() => setBookingModal(true)}
                            >
                                Check Availability & Book
                            </Button>
                            <p className="text-xs text-center text-gia-gray-medium">
                                Instant confirmation • No hidden fees
                            </p>
                        </div>
                    </Card>
                </div>
            </div>

            {/* Booking Modal */}
            <Modal
                isOpen={bookingModal}
                onClose={() => setBookingModal(false)}
                title={`Book ${resource.name}`}
            >
                <form onSubmit={handleBooking} className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gia-gray-dark">Date</label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gia-gray-medium" />
                                <input
                                    type="date"
                                    min={new Date().toISOString().split('T')[0]}
                                    value={selectedDate}
                                    onChange={(e) => setSelectedDate(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 border border-gia-gray-medium/30 rounded-lg focus:ring-2 focus:ring-gia-blue-primary"
                                    required
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gia-gray-dark">Time</label>
                            <div className="relative">
                                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gia-gray-medium" />
                                <select
                                    value={selectedTime}
                                    onChange={(e) => setSelectedTime(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 border border-gia-gray-medium/30 rounded-lg focus:ring-2 focus:ring-gia-blue-primary"
                                    required
                                >
                                    <option value="">Select slot</option>
                                    {timeSlots.map(slot => (
                                        <option key={slot.value} value={slot.value}>{slot.label}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gia-gray-dark">Notes (Optional)</label>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            className="w-full p-3 border border-gia-gray-medium/30 rounded-lg focus:ring-2 focus:ring-gia-blue-primary"
                            placeholder="Purpose of booking..."
                            rows="2"
                        />
                    </div>

                    <div className="bg-gia-gray-light/30 p-4 rounded-xl border border-gia-gray-light mb-4">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-sm text-gia-gray-dark">Booking Fee</span>
                            <span className="font-bold text-gia-gray-dark">$0.00</span>
                        </div>
                        <div className="flex justify-between items-center text-sm text-gia-gray-medium">
                            <span>Duration</span>
                            <span>30 Minutes</span>
                        </div>
                        <div className="mt-4 pt-4 border-t border-gia-gray-light flex justify-between items-center">
                            <span className="font-bold text-gia-blue-dark">Total</span>
                            <span className="font-bold text-xl text-gia-blue-primary">$0.00</span>
                        </div>
                    </div>

                    <Button
                        type="submit"
                        disabled={bookingInProgress}
                        className="w-full py-3 flex items-center justify-center gap-2 text-lg"
                    >
                        {bookingInProgress ? (
                            <>Booking...</>
                        ) : (
                            <><Calendar className="w-5 h-5" /> Confirm Booking</>
                        )}
                    </Button>
                </form>
            </Modal>
        </div>
    );
};
