const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const authMiddleware = require('../middleware/auth');
const adminAuthMiddleware = require('../middleware/adminAuth');

// All booking routes require authentication
router.use(authMiddleware);

// Check availability (any authenticated user)
router.get('/availability/:resourceId', bookingController.checkAvailability);

// User booking routes
router.post('/', bookingController.createBooking);
router.get('/my', bookingController.getMyBookings);
router.put('/:id/cancel', bookingController.cancelBooking);

// Admin routes
router.get('/all', adminAuthMiddleware, bookingController.getAllBookings);

module.exports = router;
