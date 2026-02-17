const { PrismaClient } = require('@prisma/client');
const { generateTrackingId } = require('../utils/trackingId');
const { getEscalationLevel, getEscalationColor } = require('../utils/escalation');

const prisma = new PrismaClient();

// Create a new complaint (public)
const createComplaint = async (req, res) => {
    try {
        const { enrollmentNumber, studentName, hostel, roomNumber, category, issueType } = req.body;

        if (!enrollmentNumber || !studentName || !hostel || !roomNumber || !category || !issueType) {
            return res.status(400).json({ error: 'All fields are required.' });
        }

        // Validate category
        const validCategories = ['ELECTRICITY', 'PLUMBING', 'GENERAL'];
        if (!validCategories.includes(category)) {
            return res.status(400).json({ error: 'Invalid category.' });
        }

        // Auto-assign technician based on category
        const technician = await prisma.user.findFirst({
            where: {
                role: 'TECHNICIAN',
                category_specialization: category,
            },
        });

        // Generate unique tracking ID
        let trackingId;
        let isUnique = false;
        while (!isUnique) {
            trackingId = generateTrackingId();
            const existing = await prisma.complaint.findUnique({ where: { trackingId } });
            if (!existing) isUnique = true;
        }

        const complaint = await prisma.complaint.create({
            data: {
                trackingId,
                enrollmentNumber,
                studentName,
                hostel,
                roomNumber,
                category,
                issueType,
                status: 'PENDING',
                assignedTechnicianId: technician?.id || null,
            },
            include: {
                assignedTechnician: {
                    select: { id: true, name: true, email: true },
                },
            },
        });

        res.status(201).json({
            message: 'Complaint submitted successfully!',
            trackingId: complaint.trackingId,
            complaint,
        });
    } catch (err) {
        console.error('Create complaint error:', err);
        res.status(500).json({ error: 'Failed to submit complaint.' });
    }
};

// Track complaint by tracking ID (public)
const trackComplaint = async (req, res) => {
    try {
        const { trackingId } = req.params;

        const complaint = await prisma.complaint.findUnique({
            where: { trackingId },
            include: {
                assignedTechnician: {
                    select: { id: true, name: true },
                },
                escalationLogs: {
                    orderBy: { createdAt: 'desc' },
                },
            },
        });

        if (!complaint) {
            return res.status(404).json({ error: 'Complaint not found.' });
        }

        // Compute dynamic escalation level
        const escalationLevel = getEscalationLevel(complaint.createdAt);
        const escalationColor = getEscalationColor(escalationLevel);

        res.json({
            ...complaint,
            escalationLevel,
            escalationColor,
        });
    } catch (err) {
        console.error('Track complaint error:', err);
        res.status(500).json({ error: 'Failed to track complaint.' });
    }
};

// Student confirms resolution (public)
const confirmResolution = async (req, res) => {
    try {
        const { id } = req.params;

        const complaint = await prisma.complaint.findUnique({ where: { id } });
        if (!complaint) {
            return res.status(404).json({ error: 'Complaint not found.' });
        }

        if (complaint.status !== 'RESOLVED_BY_TECHNICIAN') {
            return res.status(400).json({
                error: 'Complaint can only be confirmed when status is RESOLVED_BY_TECHNICIAN.',
            });
        }

        const updated = await prisma.complaint.update({
            where: { id },
            data: {
                status: 'CONFIRMED_BY_STUDENT',
                confirmedByStudent: true,
            },
        });

        res.json({ message: 'Resolution confirmed. Thank you!', complaint: updated });
    } catch (err) {
        console.error('Confirm resolution error:', err);
        res.status(500).json({ error: 'Failed to confirm resolution.' });
    }
};

module.exports = { createComplaint, trackComplaint, confirmResolution };
