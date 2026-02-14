const { PrismaClient } = require('@prisma/client');
const { notifyUser } = require('../utils/notificationHelper');
const { templates } = require('../utils/emailService');

const prisma = new PrismaClient();

// Business rules
const BUSINESS_HOURS_START = 8; // 8 AM
const BUSINESS_HOURS_END = 20; // 8 PM
const MIN_BOOKING_DURATION_MINUTES = 30;
const MAX_BOOKING_DURATION_HOURS = 8;
const TIME_SLOT_INCREMENT_MINUTES = 30;

// Helper function to check if booking times overlap
const checkTimeOverlap = (start1, end1, start2, end2) => {
    return start1 < end2 && end1 > start2;
};

// Helper function to validate booking time
const validateBookingTime = (startTime, endTime) => {
    const start = new Date(startTime);
    const end = new Date(endTime);
    const now = new Date();

    // Check if dates are  valid
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return { valid: false, error: 'Invalid date format' };
    }

    // Check if booking is in the past
    if (start < now) {
        return { valid: false, error: 'Cannot book in the past' };
    }

    // Check if end time is after start time
    if (end <= start) {
        return { valid: false, error: 'End time must be after start time' };
    }

    // Check minimum duration (30 minutes)
    const durationMinutes = (end - start) / (1000 * 60);
    if (durationMinutes < MIN_BOOKING_DURATION_MINUTES) {
        return { valid: false, error: `Minimum booking duration is ${MIN_BOOKING_DURATION_MINUTES} minutes` };
    }

    // Check maximum duration (8 hours)
    const durationHours = durationMinutes / 60;
    if (durationHours > MAX_BOOKING_DURATION_HOURS) {
        return { valid: false, error: `Maximum booking duration is ${MAX_BOOKING_DURATION_HOURS} hours` };
    }

    // Check business hours (Disabled for timezone flexibility)
    // const startHour = start.getHours();
    // const endHour = end.getHours();

    // if (startHour < BUSINESS_HOURS_START || endHour > BUSINESS_HOURS_END) {
    //     return { valid: false, error: `Bookings allowed only between ${BUSINESS_HOURS_START}:00 and ${BUSINESS_HOURS_END}:00` };
    // }

    // Check time slot increment (30 minutes)
    const startMinutes = start.getMinutes();
    const endMinutes = end.getMinutes();

    if (startMinutes % TIME_SLOT_INCREMENT_MINUTES !== 0 || endMinutes % TIME_SLOT_INCREMENT_MINUTES !== 0) {
        return { valid: false, error: `Time slots must be in ${TIME_SLOT_INCREMENT_MINUTES}-minute increments` };
    }

    return { valid: true };
};

// Check resource availability
const checkAvailability = async (req, res) => {
    try {
        const { resourceId } = req.params;
        const { startTime, endTime } = req.query;

        if (!startTime || !endTime) {
            return res.status(400).json({ error: 'Start time and end time are required' });
        }

        // Validate booking time
        const validation = validateBookingTime(startTime, endTime);
        if (!validation.valid) {
            return res.status(400).json({ error: validation.error });
        }

        // Check for overlapping bookings
        const overlappingBookings = await prisma.booking.findMany({
            where: {
                resourceId,
                status: { not: 'CANCELLED' },
                OR: [
                    {
                        AND: [
                            { startTime: { lte: new Date(startTime) } },
                            { endTime: { gt: new Date(startTime) } }
                        ]
                    },
                    {
                        AND: [
                            { startTime: { lt: new Date(endTime) } },
                            { endTime: { gte: new Date(endTime) } }
                        ]
                    },
                    {
                        AND: [
                            { startTime: { gte: new Date(startTime) } },
                            { endTime: { lte: new Date(endTime) } }
                        ]
                    }
                ]
            }
        });

        const isAvailable = overlappingBookings.length === 0;

        res.json({
            available: isAvailable,
            message: isAvailable ? 'Resource is available' : 'Resource is not available for selected time',
            conflictingBookings: isAvailable ? [] : overlappingBookings.length
        });
    } catch (error) {
        console.error('Check availability error:', error);
        res.status(500).json({ error: 'Failed to check availability' });
    }
};

// Create new booking
const createBooking = async (req, res) => {
    try {
        const { resourceId, startTime, endTime, notes } = req.body;
        const userId = req.user.id;

        // Validation
        if (!resourceId || !startTime || !endTime) {
            return res.status(400).json({ error: 'Resource, start time, and end time are required' });
        }

        // Validate booking time
        const validation = validateBookingTime(startTime, endTime);
        if (!validation.valid) {
            return res.status(400).json({ error: validation.error });
        }

        // Check if resource exists and is active
        const resource = await prisma.resource.findUnique({
            where: { id: resourceId }
        });

        if (!resource) {
            return res.status(404).json({ error: 'Resource not found' });
        }

        if (!resource.isActive) {
            return res.status(400).json({ error: 'Resource is not available for booking' });
        }

        // Check for conflicts
        const conflicts = await prisma.booking.findMany({
            where: {
                resourceId,
                status: { not: 'CANCELLED' },
                OR: [
                    {
                        AND: [
                            { startTime: { lte: new Date(startTime) } },
                            { endTime: { gt: new Date(startTime) } }
                        ]
                    },
                    {
                        AND: [
                            { startTime: { lt: new Date(endTime) } },
                            { endTime: { gte: new Date(endTime) } }
                        ]
                    },
                    {
                        AND: [
                            { startTime: { gte: new Date(startTime) } },
                            { endTime: { lte: new Date(endTime) } }
                        ]
                    }
                ]
            }
        });

        if (conflicts.length > 0) {
            return res.status(409).json({ error: 'Resource is already booked for this time slot' });
        }

        // Create booking
        const booking = await prisma.booking.create({
            data: {
                userId,
                resourceId,
                startTime: new Date(startTime),
                endTime: new Date(endTime),
                notes,
                status: 'CONFIRMED'
            },
            include: {
                resource: {
                    include: {
                        creator: true
                    }
                },
                user: true
            }
        });

        // 1. Notify Booker (In-app + Email)
        await notifyUser({
            userId,
            email: booking.user.email,
            title: 'Booking Confirmed',
            message: `Your booking for ${booking.resource.name} is confirmed for ${new Date(startTime).toLocaleString()}.`,
            emailTemplate: templates.bookingConfirmed(booking.resource.name, startTime, endTime)
        });

        // 2. Notify Creator (if any)
        if (booking.resource.creator) {
            await notifyUser({
                userId: booking.resource.creator.id,
                email: booking.resource.creator.email,
                title: 'New Booking for Your Resource',
                message: `${booking.user.name} has booked your resource ${booking.resource.name}.`,
                emailTemplate: templates.newBookingForCreator(booking.resource.name, booking.user.name, startTime)
            });
        }

        res.status(201).json({ booking });
    } catch (error) {
        console.error('Create booking error:', error);
        res.status(500).json({ error: 'Failed to create booking' });
    }
};

// Get user's bookings
const getMyBookings = async (req, res) => {
    try {
        const userId = req.user.id;
        const { status, upcoming } = req.query;

        const where = { userId };

        if (status) {
            where.status = status;
        }

        if (upcoming === 'true') {
            where.endTime = { gte: new Date() };
        }

        const bookings = await prisma.booking.findMany({
            where,
            include: {
                resource: {
                    select: {
                        id: true,
                        name: true,
                        type: true,
                        location: true,
                        imageUrl: true
                    }
                }
            },
            orderBy: { startTime: 'desc' }
        });

        res.json({ bookings });
    } catch (error) {
        console.error('Get bookings error:', error);
        res.status(500).json({ error: 'Failed to fetch bookings' });
    }
};

// Get all bookings (admin only)
const getAllBookings = async (req, res) => {
    try {
        const { status, resourceId, upcoming } = req.query;

        const where = {};

        if (status) {
            where.status = status;
        }

        if (resourceId) {
            where.resourceId = resourceId;
        }

        if (upcoming === 'true') {
            where.endTime = { gte: new Date() };
        }

        const bookings = await prisma.booking.findMany({
            where,
            include: {
                resource: {
                    select: {
                        id: true,
                        name: true,
                        type: true,
                        location: true
                    }
                },
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            },
            orderBy: { startTime: 'desc' }
        });

        res.json({ bookings });
    } catch (error) {
        console.error('Get all bookings error:', error);
        res.status(500).json({ error: 'Failed to fetch bookings' });
    }
};

// Cancel booking
const cancelBooking = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const isAdmin = req.user.role === 'ADMIN';

        // Find booking
        const booking = await prisma.booking.findUnique({
            where: { id }
        });

        if (!booking) {
            return res.status(404).json({ error: 'Booking not found' });
        }

        // Check authorization (user can only cancel their own bookings, admin can cancel any)
        if (booking.userId !== userId && !isAdmin) {
            return res.status(403).json({ error: 'Not authorized to cancel this booking' });
        }

        // Check if booking is already cancelled
        if (booking.status === 'CANCELLED') {
            return res.status(400).json({ error: 'Booking is already cancelled' });
        }

        // Update booking status
        const updatedBooking = await prisma.booking.update({
            where: { id },
            data: { status: 'CANCELLED' },
            include: {
                resource: {
                    include: {
                        creator: true
                    }
                },
                user: true
            }
        });

        // Notify Booker
        await notifyUser({
            userId: updatedBooking.userId,
            email: updatedBooking.user.email,
            title: 'Booking Cancelled',
            message: `Your booking for ${updatedBooking.resource.name} has been cancelled.`,
            emailTemplate: templates.bookingStatusChanged(updatedBooking.resource.name, 'CANCELLED')
        });

        // Notify Creator
        if (updatedBooking.resource.creator) {
            await notifyUser({
                userId: updatedBooking.resource.creator.id,
                email: updatedBooking.resource.creator.email,
                title: 'Booking Cancelled',
                message: `Booking for your resource ${updatedBooking.resource.name} has been cancelled.`,
                emailTemplate: templates.bookingStatusChanged(updatedBooking.resource.name, 'CANCELLED')
            });
        }

        res.json({ booking: updatedBooking, message: 'Booking cancelled successfully' });
    } catch (error) {
        console.error('Cancel booking error:', error);
        res.status(500).json({ error: 'Failed to cancel booking' });
    }
};

module.exports = {
    checkAvailability,
    createBooking,
    getMyBookings,
    getAllBookings,
    cancelBooking
};
