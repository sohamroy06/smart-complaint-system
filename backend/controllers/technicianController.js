const { PrismaClient } = require('@prisma/client');
const { getEscalationLevel, getEscalationColor } = require('../utils/escalation');

const prisma = new PrismaClient();

// Get complaints assigned to the logged-in technician
const getMyComplaints = async (req, res) => {
    try {
        const { status } = req.query;

        const where = { assignedTechnicianId: req.user.id };
        if (status && ['PENDING', 'IN_PROGRESS', 'ESCALATED', 'RESOLVED_BY_TECHNICIAN', 'CONFIRMED_BY_STUDENT'].includes(status)) {
            where.status = status;
        }

        const complaints = await prisma.complaint.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            include: {
                escalationLogs: {
                    orderBy: { createdAt: 'desc' },
                    take: 1,
                },
            },
        });

        // Add dynamic escalation info
        const enriched = complaints.map((c) => ({
            ...c,
            escalationLevel: getEscalationLevel(c.createdAt),
            escalationColor: getEscalationColor(getEscalationLevel(c.createdAt)),
        }));

        res.json(enriched);
    } catch (err) {
        console.error('Get technician complaints error:', err);
        res.status(500).json({ error: 'Failed to fetch complaints.' });
    }
};

// Update complaint status
const updateComplaintStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const validStatuses = ['IN_PROGRESS', 'RESOLVED_BY_TECHNICIAN'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ error: 'Invalid status. Use IN_PROGRESS or RESOLVED_BY_TECHNICIAN.' });
        }

        const complaint = await prisma.complaint.findUnique({ where: { id } });
        if (!complaint) {
            return res.status(404).json({ error: 'Complaint not found.' });
        }

        if (complaint.assignedTechnicianId !== req.user.id) {
            return res.status(403).json({ error: 'You are not assigned to this complaint.' });
        }

        const updateData = { status };
        if (status === 'RESOLVED_BY_TECHNICIAN') {
            updateData.resolvedAt = new Date();
        }

        const updated = await prisma.complaint.update({
            where: { id },
            data: updateData,
        });

        res.json({ message: 'Complaint status updated.', complaint: updated });
    } catch (err) {
        console.error('Update complaint status error:', err);
        res.status(500).json({ error: 'Failed to update complaint.' });
    }
};

module.exports = { getMyComplaints, updateComplaintStatus };
