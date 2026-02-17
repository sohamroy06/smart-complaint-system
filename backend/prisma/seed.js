const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database...');

    // Clear existing data
    await prisma.escalationLog.deleteMany();
    await prisma.complaint.deleteMany();
    await prisma.user.deleteMany();

    const hashedPassword = await bcrypt.hash('password123', 10);

    // Create Admin
    const admin = await prisma.user.create({
        data: {
            name: 'Admin User',
            email: 'admin@hostel.com',
            password: hashedPassword,
            role: 'ADMIN',
        },
    });
    console.log(`✅ Admin created: ${admin.email}`);

    // Create Technicians (one per category)
    const technicians = [
        { name: 'Rajesh Kumar', email: 'rajesh@hostel.com', category: 'ELECTRICITY' },
        { name: 'Sunil Sharma', email: 'sunil@hostel.com', category: 'PLUMBING' },
        { name: 'Amit Verma', email: 'amit@hostel.com', category: 'GENERAL' },
    ];

    for (const tech of technicians) {
        const user = await prisma.user.create({
            data: {
                name: tech.name,
                email: tech.email,
                password: hashedPassword,
                role: 'TECHNICIAN',
                category_specialization: tech.category,
            },
        });
        console.log(`✅ Technician created: ${user.email} (${tech.category})`);
    }

    console.log('\n🎉 Seed data complete!');
    console.log('\n📋 Login credentials:');
    console.log('   Admin:      admin@hostel.com / password123');
    console.log('   Technician: rajesh@hostel.com / password123 (Electricity)');
    console.log('   Technician: sunil@hostel.com / password123 (Plumbing)');
    console.log('   Technician: amit@hostel.com / password123 (General)');
}

main()
    .catch((e) => {
        console.error('❌ Seed error:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
