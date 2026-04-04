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
            email: 'admin@campus.com',
            password: hashedPassword,
            role: 'ADMIN',
        },
    });
    console.log(`✅ Admin created: ${admin.email}`);

    const technicians = [
        { name: 'Rajesh Kumar', email: 'rajesh@campus.com', category: 'ELECTRICITY' },
        { name: 'Sunil Sharma', email: 'sunil@campus.com',  category: 'PLUMBING'   },
        { name: 'Amit Verma',   email: 'amit@campus.com',   category: 'GENERAL'    },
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
        { enrollmentNumber: 'ENR001', name: 'Soham Roy',     hostel: 'Punjab House',    roomNumber: 'PH-101', phoneNumber: '9876543210' },
        { enrollmentNumber: 'ENR002', name: 'Priya Sharma',  hostel: 'UP House',        roomNumber: 'UH-205', phoneNumber: '9876543211' },
        { enrollmentNumber: 'ENR003', name: 'Arjun Mehta',   hostel: 'Rajasthan House', roomNumber: 'RH-310', phoneNumber: '9876543212' },
        { enrollmentNumber: 'ENR004', name: 'Neha Singh',    hostel: 'Punjab House',    roomNumber: 'PH-402', phoneNumber: '9876543213' },
        { enrollmentNumber: 'ENR005', name: 'Rahul Joshi',   hostel: 'Nepal House',     roomNumber: 'NH-501', phoneNumber: '9876543214' },
    ];

    for (const student of students) {
        await prisma.student.create({ data: student });
        console.log(`✅ Student registered: ${student.enrollmentNumber} — ${student.name}`);
    }

    console.log('\n🎉 Seed data complete!');
    console.log('\n📋 Login credentials:');
    console.log('   Admin:      admin@campus.com / password123');
    console.log('   Technician: rajesh@campus.com / password123 (Electricity)');
    console.log('   Technician: sunil@campus.com / password123 (Plumbing)');
    console.log('   Technician: amit@campus.com / password123 (General)');
    console.log('\n📚 Student enrollment numbers:');
    console.log('   ENR001 — Soham Roy     (Punjab House / PH-101) — 9876543210');
    console.log('   ENR002 — Priya Sharma  (UP House / UH-205)     — 9876543211');
    console.log('   ENR003 — Arjun Mehta   (Rajasthan House / RH-310) — 9876543212');
    console.log('   ENR004 — Neha Singh    (Punjab House / PH-402) — 9876543213');
    console.log('   ENR005 — Rahul Joshi   (Nepal House / NH-501)  — 9876543214');
}

main()
    .catch((e) => {
        console.error('❌ Seed error:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
