const { PrismaClient } = require('@prisma/client');
const { getEscalationLevel, getEscalationColor } = require('../utils/escalation');

const prisma = new PrismaClient();

// Get all complaints with optional filters
const getAllComplaints = async (req, res) => {
    try {
        const { status, category, escalated } = req.query;

        const where = {};
        if (status) where.status = status;
        if (category) where.category = category;
        if (escalated === 'true') where.status = 'ESCALATED';

        // Check if isUrgent column exists by trying with it first
        let complaints;
        try {
            complaints = await prisma.complaint.findMany({
                where,
                orderBy: [
                    { isUrgent: 'desc' },
                    { createdAt: 'desc' },
                ],
                include: {
                    assignedTechnician: {
                        select: { id: true, name: true, email: true },
                    },
                    escalationLogs: {
                        orderBy: { createdAt: 'desc' },
                        take: 1,
                    },
                },
            });
        } catch (orderErr) {
            // Fallback if isUrgent column doesn't exist yet (migration not run)
            console.warn('isUrgent column not found, falling back to createdAt sort.');
            complaints = await prisma.complaint.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                include: {
                    assignedTechnician: {
                        select: { id: true, name: true, email: true },
                    },
                    escalationLogs: {
                        orderBy: { createdAt: 'desc' },
                        take: 1,
                    },
                },
            });
        }

        const enriched = complaints.map((c) => ({
            ...c,
            isUrgent: c.isUrgent || false,
            escalationLevel: getEscalationLevel(c.createdAt),
            escalationColor: getEscalationColor(getEscalationLevel(c.createdAt)),
        }));

        res.json(enriched);
    } catch (err) {
        console.error('Get all complaints error:', err);
        res.status(500).json({ error: 'Failed to fetch complaints.' });
    }
};

// Assign technician to a complaint
const assignTechnician = async (req, res) => {
    try {
        const { complaintId } = req.params;
        const { technicianId } = req.body;

        if (!technicianId) {
            return res.status(400).json({ error: 'Technician ID is required.' });
        }

        const technician = await prisma.user.findUnique({ where: { id: technicianId } });
        if (!technician || technician.role !== 'TECHNICIAN') {
            return res.status(404).json({ error: 'Technician not found.' });
        }

        const updated = await prisma.complaint.update({
            where: { id: complaintId },
            data: { assignedTechnicianId: technicianId },
            include: {
                assignedTechnician: {
                    select: { id: true, name: true, email: true },
                },
            },
        });

        res.json({ message: 'Technician assigned successfully.', complaint: updated });
    } catch (err) {
        console.error('Assign technician error:', err);
        res.status(500).json({ error: 'Failed to assign technician.' });
    }
};

// Toggle urgent status on a complaint
const toggleUrgent = async (req, res) => {
    try {
        const { id } = req.params;

        const complaint = await prisma.complaint.findUnique({ where: { id } });
        if (!complaint) {
            return res.status(404).json({ error: 'Complaint not found.' });
        }

        const currentUrgent = complaint.isUrgent || false;
        const updated = await prisma.complaint.update({
            where: { id },
            data: { isUrgent: !currentUrgent },
        });

        res.json({
            message: updated.isUrgent ? 'Complaint marked as urgent.' : 'Urgent flag removed.',
            complaint: updated,
        });
    } catch (err) {
        console.error('Toggle urgent error:', err);
        res.status(500).json({ error: 'Failed to toggle urgent status. Have you run the database migration?' });
    }
};

// Get analytics data
const getAnalytics = async (req, res) => {
    try {
        // Total complaints
        const totalComplaints = await prisma.complaint.count();

        // Urgent complaints count — graceful fallback
        let urgentCount = 0;
        try {
            urgentCount = await prisma.complaint.count({
                where: { isUrgent: true, status: { notIn: ['CONFIRMED_BY_STUDENT'] } },
            });
        } catch (e) {
            // isUrgent column may not exist if migration hasn't been run
        }

        // Complaints by status
        const byStatus = await prisma.complaint.groupBy({
            by: ['status'],
            _count: { id: true },
        });

        // Complaints by category
        const byCategory = await prisma.complaint.groupBy({
            by: ['category'],
            _count: { id: true },
        });

        // Average resolution time (for resolved complaints)
        const resolvedComplaints = await prisma.complaint.findMany({
            where: {
                resolvedAt: { not: null },
            },
            select: {
                createdAt: true,
                resolvedAt: true,
            },
        });

        let avgResolutionTime = 0;
        if (resolvedComplaints.length > 0) {
            const totalMs = resolvedComplaints.reduce((sum, c) => {
                return sum + (new Date(c.resolvedAt) - new Date(c.createdAt));
            }, 0);
            avgResolutionTime = Math.round(totalMs / resolvedComplaints.length / (1000 * 60 * 60)); // in hours
        }

        // Technician performance
        const techPerformance = await prisma.complaint.groupBy({
            by: ['assignedTechnicianId'],
            _count: { id: true },
            where: {
                assignedTechnicianId: { not: null },
            },
        });

        // Get technician names
        const techIds = techPerformance.map((t) => t.assignedTechnicianId);
        const technicians = await prisma.user.findMany({
            where: { id: { in: techIds } },
            select: { id: true, name: true },
        });

        const techMap = {};
        technicians.forEach((t) => (techMap[t.id] = t.name));

        const techPerformanceWithNames = techPerformance.map((t) => ({
            technicianId: t.assignedTechnicianId,
            technicianName: techMap[t.assignedTechnicianId] || 'Unknown',
            totalComplaints: t._count.id,
        }));

        // Resolved count per technician
        const techResolved = await prisma.complaint.groupBy({
            by: ['assignedTechnicianId'],
            _count: { id: true },
            where: {
                assignedTechnicianId: { not: null },
                status: { in: ['RESOLVED_BY_TECHNICIAN', 'CONFIRMED_BY_STUDENT'] },
            },
        });

        techPerformanceWithNames.forEach((t) => {
            const resolved = techResolved.find((r) => r.assignedTechnicianId === t.technicianId);
            t.resolvedComplaints = resolved ? resolved._count.id : 0;
        });

        // Daily complaint count (last 30 days)
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const recentComplaints = await prisma.complaint.findMany({
            where: {
                createdAt: { gte: thirtyDaysAgo },
            },
            select: {
                createdAt: true,
            },
            orderBy: { createdAt: 'asc' },
        });

        const dailyCounts = {};
        recentComplaints.forEach((c) => {
            const day = new Date(c.createdAt).toISOString().split('T')[0];
            dailyCounts[day] = (dailyCounts[day] || 0) + 1;
        });

        const dailyComplaintData = Object.entries(dailyCounts).map(([date, count]) => ({
            date,
            count,
        }));

        // SLA breached (PENDING/IN_PROGRESS for 3+ days)
        const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
        const slaBreached = await prisma.complaint.count({
            where: {
                status: { in: ['PENDING', 'IN_PROGRESS', 'ESCALATED'] },
                createdAt: { lte: threeDaysAgo },
            },
        });

        res.json({
            totalComplaints,
            urgentCount,
            byStatus: byStatus.map((s) => ({ status: s.status, count: s._count.id })),
            byCategory: byCategory.map((c) => ({ category: c.category, count: c._count.id })),
            avgResolutionTimeHours: avgResolutionTime,
            technicianPerformance: techPerformanceWithNames,
            dailyComplaintData,
            slaBreachedCount: slaBreached,
        });
    } catch (err) {
        console.error('Analytics error:', err);
        res.status(500).json({ error: 'Failed to fetch analytics.' });
    }
};

// Get all technicians (for assignment dropdowns)
const getTechnicians = async (req, res) => {
    try {
        const technicians = await prisma.user.findMany({
            where: { role: 'TECHNICIAN' },
            select: { id: true, name: true, email: true, category_specialization: true },
        });
        res.json(technicians);
    } catch (err) {
        console.error('Get technicians error:', err);
        res.status(500).json({ error: 'Failed to fetch technicians.' });
    }
};

module.exports = { getAllComplaints, assignTechnician, getAnalytics, toggleUrgent, getTechnicians };
