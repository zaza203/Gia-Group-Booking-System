const { PrismaClient } = require('@prisma/client');
const { sendEmail, templates } = require('./emailService');

const prisma = new PrismaClient();

/**
 * Sends a notification to a specific user (In-app + Email)
 */
const notifyUser = async ({ userId, email, title, message, emailTemplate }) => {
    try {
        // 1. Create In-app notification
        await prisma.notification.create({
            data: {
                userId,
                title,
                message
            }
        });

        // 2. Send Email if template provided
        if (email && emailTemplate) {
            await sendEmail({
                to: email,
                ...emailTemplate
            });
        }
    } catch (error) {
        console.error(`Notification failed for user ${userId}:`, error);
    }
};

/**
 * Broadcasts a notification to all non-admin users
 */
const broadcastNotification = async ({ title, message, emailTemplate }) => {
    try {
        const users = await prisma.user.findMany({
            where: { role: { not: 'ADMIN' } },
            select: { id: true, email: true }
        });

        const notifications = users.map(user =>
            prisma.notification.create({
                data: {
                    userId: user.id,
                    title,
                    message
                }
            })
        );

        const emails = users.map(user =>
            sendEmail({
                to: user.email,
                ...emailTemplate
            })
        );

        // Run all in parallel
        await Promise.allSettled([...notifications, ...emails]);
    } catch (error) {
        console.error('Broadcast notification failed:', error);
    }
};

module.exports = { notifyUser, broadcastNotification };
