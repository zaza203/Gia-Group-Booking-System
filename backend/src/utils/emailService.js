const nodemailer = require('nodemailer');

// Configure mail transport
// In development, you might want to use Ethereal or a mock service.
// These variables should be in your .env file.
const transporter = nodemailer.createTransport({
    host: process.env.MAIL_HOST || 'smtp.ethereal.email',
    port: process.env.MAIL_PORT || 587,
    auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
    },
});

const APP_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

const sendEmail = async ({ to, subject, text, html }) => {
    try {
        const info = await transporter.sendMail({
            from: `"GIA Booking System" <${process.env.MAIL_FROM || 'noreply@gia-group.com'}>`,
            to,
            subject,
            text,
            html,
        });
        console.log(`Email sent: ${info.messageId}`);
        return info;
    } catch (error) {
        console.error('Email sending failed:', error);
        // Don't throw error to prevent breaking the main flow, just log it
        return null;
    }
};

const templates = {
    resourceCreatedBroadcast: (resourceName) => ({
        subject: `New Resource Available: ${resourceName}`,
        html: `
            <div style="font-family: sans-serif; padding: 20px;">
                <h2>New Resource Added!</h2>
                <p>A new resource <strong>${resourceName}</strong> is now available for booking in the GIA Booking System.</p>
                <p>Log in to the webapp to check it out and make your booking.</p>
                <a href="${APP_URL}/resources" style="display: inline-block; padding: 10px 20px; background-color: #0047FF; color: white; text-decoration: none; border-radius: 5px; font-weight: bold;">View Resources</a>
                <p style="margin-top: 20px; color: #666; font-size: 12px;">GIA Group Booking Team</p>
            </div>
        `
    }),
    resourceCreatedCreator: (resourceName) => ({
        subject: `Resource Successfully Created: ${resourceName}`,
        html: `
            <div style="font-family: sans-serif; padding: 20px;">
                <h2>Resource Created Successfully</h2>
                <p>Your resource <strong>${resourceName}</strong> has been successfully added to the system and is now visible to all users.</p>
                <a href="${APP_URL}/resources" style="display: inline-block; padding: 10px 20px; background-color: #0047FF; color: white; text-decoration: none; border-radius: 5px; font-weight: bold;">Manage Resource</a>
            </div>
        `
    }),
    bookingConfirmed: (resourceName, startTime, endTime) => ({
        subject: `Booking Confirmed: ${resourceName}`,
        html: `
            <div style="font-family: sans-serif; padding: 20px;">
                <h2>Booking Confirmed!</h2>
                <p>Your booking for <strong>${resourceName}</strong> has been confirmed.</p>
                <p><strong>Start:</strong> ${new Date(startTime).toLocaleString()}</p>
                <p><strong>End:</strong> ${new Date(endTime).toLocaleString()}</p>
                <a href="${APP_URL}/my-bookings" style="display: inline-block; padding: 10px 20px; background-color: #0047FF; color: white; text-decoration: none; border-radius: 5px; font-weight: bold;">View My Bookings</a>
            </div>
        `
    }),
    newBookingForCreator: (resourceName, bookerName, startTime) => ({
        subject: `New Booking for ${resourceName}`,
        html: `
            <div style="font-family: sans-serif; padding: 20px;">
                <h2>New Booking Created</h2>
                <p><strong>${bookerName}</strong> has booked your resource <strong>${resourceName}</strong> for ${new Date(startTime).toLocaleString()}.</p>
                <a href="${APP_URL}/my-bookings" style="display: inline-block; padding: 10px 20px; background-color: #0047FF; color: white; text-decoration: none; border-radius: 5px; font-weight: bold;">Manage Bookings</a>
            </div>
        `
    }),
    bookingStatusChanged: (resourceName, status) => ({
        subject: `Booking Status Updated: ${resourceName}`,
        html: `
            <div style="font-family: sans-serif; padding: 20px;">
                <h2>Booking Status Update</h2>
                <p>The status of your booking for <strong>${resourceName}</strong> has been changed to <strong>${status}</strong>.</p>
                <a href="${APP_URL}/my-bookings" style="display: inline-block; padding: 10px 20px; background-color: #0047FF; color: white; text-decoration: none; border-radius: 5px; font-weight: bold;">Check Status</a>
            </div>
        `
    })
};

module.exports = { sendEmail, templates };
