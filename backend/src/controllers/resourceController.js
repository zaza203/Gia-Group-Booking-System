const { PrismaClient } = require('@prisma/client');
const { notifyUser, broadcastNotification } = require('../utils/notificationHelper');
const { templates } = require('../utils/emailService');

const prisma = new PrismaClient();

// Get all resources (with optional filters)
const getAllResources = async (req, res) => {
    try {
        const { type, isActive, search } = req.query;

        const where = {};

        if (type) {
            where.type = type;
        }

        // Enforce active resources for non-admins
        if (req.user.role !== 'ADMIN') {
            where.isActive = true;
        } else if (isActive !== undefined) {
            where.isActive = isActive === 'true';
        }

        if (search) {
            where.OR = [
                { name: { contains: search, mode: 'insensitive' } },
                { description: { contains: search, mode: 'insensitive' } },
                { location: { contains: search, mode: 'insensitive' } }
            ];
        }

        const resources = await prisma.resource.findMany({
            where,
            orderBy: { createdAt: 'desc' }
        });

        res.json({ resources });
    } catch (error) {
        console.error('Get resources error:', error);
        res.status(500).json({ error: 'Failed to fetch resources' });
    }
};

// Get single resource by ID
const getResourceById = async (req, res) => {
    try {
        const { id } = req.params;

        const resource = await prisma.resource.findUnique({
            where: { id },
            include: {
                bookings: {
                    where: {
                        status: { not: 'CANCELLED' },
                        endTime: { gte: new Date() }
                    },
                    select: {
                        id: true,
                        startTime: true,
                        endTime: true,
                        status: true
                    },
                    orderBy: { startTime: 'asc' }
                }
            }
        });

        if (!resource) {
            return res.status(404).json({ error: 'Resource not found' });
        }

        res.json({ resource });
    } catch (error) {
        console.error('Get resource error:', error);
        res.status(500).json({ error: 'Failed to fetch resource' });
    }
};

// Create new resource (admin only)
const createResource = async (req, res) => {
    try {
        const { name, type, description, capacity, location, imageUrl } = req.body;

        let finalImageUrl = imageUrl;
        if (req.file) {
            finalImageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
        }

        // Validation
        if (!name || !type) {
            return res.status(400).json({ error: 'Name and type are required' });
        }

        if (!['MEETING_ROOM', 'VEHICLE'].includes(type)) {
            return res.status(400).json({ error: 'Invalid resource type' });
        }

        const resource = await prisma.resource.create({
            data: {
                name,
                type,
                description,
                capacity: capacity ? parseInt(capacity) : null,
                location,
                imageUrl: finalImageUrl,
                creatorId: req.user.id
            }
        });

        // 1. Notify Creator
        await notifyUser({
            userId: req.user.id,
            email: req.user.email,
            title: 'Resource Created',
            message: `Your resource ${resource.name} has been successfully created.`,
            emailTemplate: templates.resourceCreatedCreator(resource.name)
        });

        // 2. Broadcast to all users
        await broadcastNotification({
            title: 'New Resource Available',
            message: `A new ${resource.type.toLowerCase().replace('_', ' ')} "${resource.name}" is now available for booking.`,
            emailTemplate: templates.resourceCreatedBroadcast(resource.name)
        });

        res.status(201).json({ resource });
    } catch (error) {
        console.error('Create resource error:', error);
        res.status(500).json({ error: 'Failed to create resource' });
    }
};

// Update resource (admin only)
const updateResource = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, type, description, capacity, location, imageUrl, isActive } = req.body;

        let finalImageUrl = imageUrl;
        if (req.file) {
            finalImageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
        }

        // Check if resource exists
        const existingResource = await prisma.resource.findUnique({
            where: { id }
        });

        if (!existingResource) {
            return res.status(404).json({ error: 'Resource not found' });
        }

        const resource = await prisma.resource.update({
            where: { id },
            data: {
                ...(name && { name }),
                ...(type && { type }),
                ...(description !== undefined && { description }),
                ...(capacity !== undefined && { capacity: capacity ? parseInt(capacity) : null }),
                ...(location !== undefined && { location }),
                // Only update imageUrl if provided (via file or string)
                ...(finalImageUrl !== undefined && { imageUrl: finalImageUrl }),
                ...(isActive !== undefined && { isActive: isActive === 'true' }) // Check for string 'true' from form data
            }
        });

        res.json({ resource });
    } catch (error) {
        console.error('Update resource error:', error);
        res.status(500).json({ error: 'Failed to update resource' });
    }
};

// Delete resource (admin only)
const deleteResource = async (req, res) => {
    try {
        const { id } = req.params;

        // Check if resource exists
        const resource = await prisma.resource.findUnique({
            where: { id },
            include: {
                bookings: {
                    where: {
                        status: { not: 'CANCELLED' },
                        endTime: { gte: new Date() }
                    }
                }
            }
        });

        if (!resource) {
            return res.status(404).json({ error: 'Resource not found' });
        }

        // Check if resource has active bookings
        if (resource.bookings.length > 0) {
            return res.status(400).json({
                error: 'Cannot delete resource with active bookings',
                activeBookings: resource.bookings.length
            });
        }

        await prisma.resource.delete({
            where: { id }
        });

        res.json({ message: 'Resource deleted successfully' });
    } catch (error) {
        console.error('Delete resource error:', error);
        res.status(500).json({ error: 'Failed to delete resource' });
    }
};

module.exports = {
    getAllResources,
    getResourceById,
    createResource,
    updateResource,
    deleteResource
};
