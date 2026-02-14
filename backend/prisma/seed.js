const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database...');

    // Create admin user
    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@gia.com' },
        update: {},
        create: {
            email: 'admin@gia.com',
            name: 'GIA Admin',
            password: adminPassword,
            role: 'ADMIN',
        },
    });
    console.log('✅ Created admin user:', admin.email);

    // Create regular test user
    const userPassword = await bcrypt.hash('user123', 10);
    const user = await prisma.user.upsert({
        where: { email: 'user@gia.com' },
        update: {},
        create: {
            email: 'user@gia.com',
            name: 'Test User',
            password: userPassword,
            role: 'USER',
        },
    });
    console.log('✅ Created test user:', user.email);

    // Create Meeting Rooms
    const meetingRooms = [
        {
            name: 'Executive Boardroom',
            type: 'MEETING_ROOM',
            description: 'Large boardroom with video conferencing, whiteboard, and seating for 20 people',
            capacity: 20,
            location: 'Floor 5, Building A',
            imageUrl: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800',
        },
        {
            name: 'Conference Room A',
            type: 'MEETING_ROOM',
            description: 'Mid-size conference room with projector and seating for 12',
            capacity: 12,
            location: 'Floor 3, Building A',
            imageUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800',
        },
        {
            name: 'Innovation Lab',
            type: 'MEETING_ROOM',
            description: 'Modern collaborative space with standing desks, whiteboard walls, and tech setup',
            capacity: 8,
            location: 'Floor 2, Building B',
            imageUrl: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800',
        },
        {
            name: 'Small Meeting Room 1',
            type: 'MEETING_ROOM',
            description: 'Cozy room perfect for small team meetings or 1-on-1s',
            capacity: 4,
            location: 'Floor 3, Building A',
            imageUrl: 'https://images.unsplash.com/photo-1556761175-4b46a572b786?w=800',
        },
        {
            name: 'Training Center',
            type: 'MEETING_ROOM',
            description: 'Large training room with multiple screens and classroom-style seating',
            capacity: 30,
            location: 'Floor 1, Building B',
            imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
        },
    ];

    for (const room of meetingRooms) {
        const created = await prisma.resource.upsert({
            where: {
                id: `room-${room.name.toLowerCase().replace(/\s+/g, '-')}`
            },
            update: {},
            create: {
                ...room,
                id: `room-${room.name.toLowerCase().replace(/\s+/g, '-')}`,
            },
        });
        console.log('✅ Created meeting room:', created.name);
    }

    // Create Vehicles
    const vehicles = [
        {
            name: 'Tesla Model S - Blue',
            type: 'VEHICLE',
            description: 'Electric sedan, automatic, GPS navigation, premium sound system',
            capacity: 5,
            location: 'Parking Level 1',
            imageUrl: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800',
        },
        {
            name: 'Mercedes Sprinter Van',
            type: 'VEHICLE',
            description: 'Large passenger van for team transport, 14 seats, climate control',
            capacity: 14,
            location: 'Parking Level 2',
            imageUrl: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800',
        },
        {
            name: 'BMW X5 - Silver',
            type: 'VEHICLE',
            description: 'Luxury SUV, automatic, leather seats, all-wheel drive',
            capacity: 7,
            location: 'Parking Level 1',
            imageUrl: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800',
        },
        {
            name: 'Toyota Camry - White',
            type: 'VEHICLE',
            description: 'Reliable sedan, automatic, fuel efficient, GPS',
            capacity: 5,
            location: 'Parking Level 2',
            imageUrl: 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800',
        },
    ];

    for (const vehicle of vehicles) {
        const created = await prisma.resource.upsert({
            where: {
                id: `vehicle-${vehicle.name.toLowerCase().replace(/\s+/g, '-')}`
            },
            update: {},
            create: {
                ...vehicle,
                id: `vehicle-${vehicle.name.toLowerCase().replace(/\s+/g, '-')}`,
            },
        });
        console.log('✅ Created vehicle:', created.name);
    }

    console.log('\n🎉 Seeding completed!');
    console.log('\n📝 Test Accounts:');
    console.log('   Admin: admin@gia.com / admin123');
    console.log('   User:  user@gia.com / user123');
    console.log('\n📊 Resources Created:');
    console.log(`   Meeting Rooms: ${meetingRooms.length}`);
    console.log(`   Vehicles: ${vehicles.length}`);
}

main()
    .catch((e) => {
        console.error('❌ Seeding failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
