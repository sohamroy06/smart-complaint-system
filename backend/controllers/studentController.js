const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * GET /api/students/:enrollmentNumber
 * Public — returns student info so the frontend can auto-fill the complaint form.
 * Only exposes fields needed for form auto-fill (no sensitive data).
 */
const getStudentByEnrollment = async (req, res) => {
    try {
        const enrollmentNumber = (req.params.enrollmentNumber || '').trim();

        if (!enrollmentNumber) {
            return res.status(400).json({ error: 'Enrollment number is required.' });
        }

        const student = await prisma.student.findFirst({
            where: {
                enrollmentNumber: {
                    equals: enrollmentNumber,
                    mode: 'insensitive',
                },
            },
            select: {
                enrollmentNumber: true,
                name: true,
                hostel: true,
                roomNumber: true,
                // phoneNumber intentionally omitted — students enter it themselves
            },
        });

        if (!student) {
            return res.status(404).json({ error: 'Enrollment number not found. Please check your enrollment number.' });
        }

        res.json(student);
    } catch (err) {
        console.error('Student lookup error:', err);
        res.status(500).json({ error: 'Failed to verify enrollment number.' });
    }
};

module.exports = { getStudentByEnrollment };
