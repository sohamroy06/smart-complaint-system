const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Calculate escalation level based on complaint creation time.
 *   Day 0–1 → GREEN
 *   Day 2   → YELLOW
 *   Day 3+  → RED
 */
function getEscalationLevel(createdAt) {
    const now = new Date();
    const diffMs = now - new Date(createdAt);
    const diffDays = diffMs / (1000 * 60 * 60 * 24);

    if (diffDays >= 3) return 'RED';
    if (diffDays >= 2) return 'YELLOW';
    return 'GREEN';
}

/**
 * Get escalation color hex for frontend display.
 */
function getEscalationColor(level) {
    switch (level) {
        case 'RED': return '#EF4444';
        case 'YELLOW': return '#F59E0B';
        case 'GREEN': return '#10B981';
        default: return '#6B7280';
    }
}

/**
 * Automatic escalation — run periodically.
 *   • PENDING for 3+ days → mark ESCALATED, log it
 */
async function checkAndEscalate() {
    try {
        const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);

        // Find complaints that should be escalated
        const staleComplaints = await prisma.complaint.findMany({
            where: {
                status: { in: ['PENDING', 'IN_PROGRESS'] },
                createdAt: { lte: threeDaysAgo },
            },
        });

        for (const complaint of staleComplaints) {
            // Update status to ESCALATED
            await prisma.complaint.update({
                where: { id: complaint.id },
                data: { status: 'ESCALATED' },
            });

            // Create escalation log
            await prisma.escalationLog.create({
                data: {
                    complaintId: complaint.id,
                    escalationLevel: 'RED',
                },
            });

            console.log(`⚠️  Escalated complaint ${complaint.trackingId}`);
        }

        if (staleComplaints.length > 0) {
            console.log(`🔔 Escalated ${staleComplaints.length} complaint(s)`);
        }
    } catch (err) {
        console.error('Escalation check error:', err.message);
    }
}

module.exports = { getEscalationLevel, getEscalationColor, checkAndEscalate };
