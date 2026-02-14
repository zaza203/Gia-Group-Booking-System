import api from './api';

export const bookingService = {
    // Check resource availability
    checkAvailability: async (resourceId, startTime, endTime) => {
        const response = await api.get(`/bookings/availability/${resourceId}`, {
            params: { startTime, endTime }
        });
        return response.data;
    },

    // Create new booking
    createBooking: async (bookingData) => {
        const response = await api.post('/bookings', bookingData);
        return response.data.booking;
    },

    // Get user's bookings
    // Get user bookings
    getMyBookings: async (params) => {
        const response = await api.get('/bookings/my', { params });
        return response.data.bookings;
    },

    // Get all bookings (Admin)
    getAllBookings: async () => {
        const response = await api.get('/bookings/all');
        return response.data.bookings;
    },

    // Cancel booking
    cancelBooking: async (id) => {
        const response = await api.put(`/bookings/${id}/cancel`);
        return response.data;
    },
};
