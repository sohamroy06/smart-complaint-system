const { PrismaClient } = require('@prisma/client');
const { generateTrackingId } = require('../utils/trackingId');
const { getEscalationLevel, getEscalationColor } = require('../utils/escalation');

const prisma = new PrismaClient();

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/complaints
// Create a new complaint (public)
// ─────────────────────────────────────────────────────────────────────────────
const createComplaint = async (req, res) => {
    try {
        const { enrollmentNumber, phoneNumber, category, issueType } = req.body;

        // ── Basic field validation ─────────────────────────────────────────
        if (!enrollmentNumber || !phoneNumber || !category || !issueType) {
            return res.status(400).json({ error: 'enrollmentNumber, phoneNumber, category, and issueType are required.' });
        }

        // ── Category validation ────────────────────────────────────────────
        const validCategories = ['ELECTRICITY', 'PLUMBING', 'GENERAL'];
        if (!validCategories.includes(category)) {
            return res.status(400).json({ error: 'Invalid category. Use ELECTRICITY, PLUMBING, or GENERAL.' });
        }

        // ── [1] Student Verification ───────────────────────────────────────
        // Look up the student by enrollment number; reject if not registered.
        const student = await prisma.student.findUnique({
            where: { enrollmentNumber },
        });

        if (!student) {
            return res.status(404).json({
                error: 'Enrollment number not found. Only registered students can file complaints.',
            });
        }

        // ── [2] Duplicate Complaint Prevention ────────────────────────────
        // Reject if the same student already has an ACTIVE complaint in the same category.
        const ACTIVE_STATUSES = ['PENDING', 'IN_PROGRESS', 'ESCALATED'];
        const duplicate = await prisma.complaint.findFirst({
            where: {
                enrollmentNumber,
                category,
                status: { in: ACTIVE_STATUSES },
            },
        });

        if (duplicate) {
            return res.status(409).json({
                error: 'Complaint already exists for this issue. Your existing complaint is still being processed.',
                existingTrackingId: duplicate.trackingId,
            });
        }

        // ── [3] Active Complaint Limit (max 3) ────────────────────────────
        // Count all non-closed complaints for this student.
        const NON_CLOSED_STATUSES = ['PENDING', 'IN_PROGRESS', 'ESCALATED', 'RESOLVED_BY_TECHNICIAN'];
        const activeCount = await prisma.complaint.count({
            where: {
                enrollmentNumber,
                status: { in: NON_CLOSED_STATUSES },
            },
        });

        if (activeCount >= 3) {
            return res.status(429).json({
                error: 'Maximum active complaints limit reached. Please wait for your existing complaints to be resolved before filing a new one.',
                activeCount,
            });
        }

        // ── [4] Auto-assign Technician by Category ────────────────────────
        // Pick the first available technician specialising in this category.
        const technician = await prisma.user.findFirst({
            where: {
                role: 'TECHNICIAN',
                category_specialization: category,
            },
        });

        // ── [5] Generate unique tracking ID ───────────────────────────────
        let trackingId;
        let isUnique = false;
        while (!isUnique) {
            trackingId = generateTrackingId();
            const existing = await prisma.complaint.findUnique({ where: { trackingId } });
            if (!existing) isUnique = true;
        }

        // ── [6] Create Complaint (auto-fill student details) ──────────────
        const complaint = await prisma.complaint.create({
            data: {
                trackingId,
                enrollmentNumber,
                studentName:  student.name,       // auto-filled from Student table
                hostel:       student.hostel,      // auto-filled
                roomNumber:   student.roomNumber,  // auto-filled
                phoneNumber,                       // supplied by student on form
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

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/complaints/track/:trackingId
// Track complaint by tracking ID (public)
// ─────────────────────────────────────────────────────────────────────────────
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

        // Compute dynamic SLA level — NOT stored in DB
        const escalationLevel = getEscalationLevel(complaint.createdAt);
        const escalationColor = getEscalationColor(escalationLevel);

        res.json({ ...complaint, escalationLevel, escalationColor });
    } catch (err) {
        console.error('Track complaint error:', err);
        res.status(500).json({ error: 'Failed to track complaint.' });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/complaints/phone/:phoneNumber
// Return all complaints linked to a phone number, sorted by latest
// ─────────────────────────────────────────────────────────────────────────────
const getComplaintsByPhone = async (req, res) => {
    try {
        const rawPhoneNumber = (req.params.phoneNumber || '').trim();
        const normalizedDigits = rawPhoneNumber.replace(/\D/g, '');
        const last10 = normalizedDigits.length >= 10 ? normalizedDigits.slice(-10) : normalizedDigits;

        if (!rawPhoneNumber) {
            return res.status(400).json({ error: 'Phone number is required.' });
        }

        const complaints = await prisma.complaint.findMany({
            where: {
                OR: [
                    { phoneNumber: rawPhoneNumber },
                    ...(normalizedDigits ? [{ phoneNumber: normalizedDigits }] : []),
                    ...(last10
                        ? [
                            { phoneNumber: { endsWith: last10 } },
                            { phoneNumber: { contains: last10 } },
                        ]
                        : []),
                ],
            },
            orderBy: { createdAt: 'desc' },
            include: {
                assignedTechnician: {
                    select: { id: true, name: true },
                },
                escalationLogs: {
                    orderBy: { createdAt: 'desc' },
                    take: 1,
                },
            },
        });

        // Enrich each complaint with computed SLA data
        const enriched = complaints.map((c) => ({
            ...c,
            escalationLevel: getEscalationLevel(c.createdAt),
            escalationColor: getEscalationColor(getEscalationLevel(c.createdAt)),
        }));

        res.json(enriched);
    } catch (err) {
        console.error('Get complaints by phone error:', err);
        res.status(500).json({ error: 'Failed to fetch complaints.' });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/complaints/:id/confirm
// Student confirms resolution (public)
// ─────────────────────────────────────────────────────────────────────────────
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

module.exports = { createComplaint, trackComplaint, confirmResolution, getComplaintsByPhone };
