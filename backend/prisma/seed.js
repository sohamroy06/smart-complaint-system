const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database...');

    // Clear in dependency order
    await prisma.escalationLog.deleteMany();
    await prisma.complaint.deleteMany();
    await prisma.student.deleteMany();
    await prisma.user.deleteMany();

    const hashedPassword = await bcrypt.hash('password123', 10);

    // ── Users ──────────────────────────────────────────────────────────────
    const admin = await prisma.user.create({
        data: {
            name: 'Admin User',
            email: 'admin@hostel.com',
            password: hashedPassword,
            role: 'ADMIN',
        },
    });
    console.log(`✅ Admin created: ${admin.email}`);

    const technicians = [
        { name: 'Rajesh Kumar', email: 'rajesh@hostel.com', category: 'ELECTRICITY' },
        { name: 'Sunil Sharma', email: 'sunil@hostel.com',  category: 'PLUMBING'   },
        { name: 'Amit Verma',   email: 'amit@hostel.com',   category: 'GENERAL'    },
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

    // ── Students ───────────────────────────────────────────────────────────
    const students = [
        { enrollmentNumber: 'ENR001', name: 'Soham Roy',     hostel: 'Hostel A', roomNumber: 'A-101', phoneNumber: '9876543210' },
        { enrollmentNumber: 'ENR002', name: 'Priya Sharma',  hostel: 'Hostel B', roomNumber: 'B-205', phoneNumber: '9876543211' },
        { enrollmentNumber: 'ENR003', name: 'Arjun Mehta',   hostel: 'Hostel C', roomNumber: 'C-310', phoneNumber: '9876543212' },
        { enrollmentNumber: 'ENR004', name: 'Neha Singh',    hostel: 'Hostel A', roomNumber: 'A-402', phoneNumber: '9876543213' },
        { enrollmentNumber: 'ENR005', name: 'Rahul Joshi',   hostel: 'Hostel D', roomNumber: 'D-501', phoneNumber: '9876543214' },
    ];

    for (const student of students) {
        await prisma.student.create({ data: student });
        console.log(`✅ Student registered: ${student.enrollmentNumber} — ${student.name}`);
    }

    console.log('\n🎉 Seed data complete!');
    console.log('\n📋 Login credentials:');
    console.log('   Admin:      admin@hostel.com / password123');
    console.log('   Technician: rajesh@hostel.com / password123 (Electricity)');
    console.log('   Technician: sunil@hostel.com / password123 (Plumbing)');
    console.log('   Technician: amit@hostel.com / password123 (General)');
    console.log('\n📚 Student enrollment numbers:');
    console.log('   ENR001 — Soham Roy     (Hostel A / A-101) — 9876543210');
    console.log('   ENR002 — Priya Sharma  (Hostel B / B-205) — 9876543211');
    console.log('   ENR003 — Arjun Mehta   (Hostel C / C-310) — 9876543212');
}

main()
    .catch((e) => {
        console.error('❌ Seed error:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
