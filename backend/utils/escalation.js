const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Calculate SLA level based on complaint age.
 *   0–1 days → GREEN
 *   2 days   → YELLOW  (technician notification zone)
 *   3+ days  → RED     (admin escalation zone)
 */
function calculateSLA(createdAt) {
    const now = new Date();
    const diffMs = now - new Date(createdAt);
    const diffDays = diffMs / (1000 * 60 * 60 * 24);

    if (diffDays >= 3) return 'RED';
    if (diffDays >= 2) return 'YELLOW';
    return 'GREEN';
}

// Backward-compatible alias used by existing controllers
const getEscalationLevel = calculateSLA;

/**
 * Calculate number of days pending (integer, floored).
 */
function calculateDaysPending(createdAt) {
    const now = new Date();
    const diffMs = now - new Date(createdAt);
    return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * Get escalation color hex for frontend display.
 * NOTE: Colors are computed here — NOT stored in the DB.
 */
function getEscalationColor(level) {
    switch (level) {
        case 'RED':    return '#EF4444';
        case 'YELLOW': return '#F59E0B';
        case 'GREEN':  return '#10B981';
        default:       return '#6B7280';
    }
}

/**
 * Automatic escalation — run periodically via setInterval in server.js.
 *
 * Rules:
 *  • 2-day old PENDING/IN_PROGRESS → log YELLOW entry (notifies technician)
 *  • 3-day old PENDING/IN_PROGRESS → mark ESCALATED + log RED entry
 *  • Resolved but not confirmed within 48 hrs → mark ESCALATED + log RED entry
 */
async function checkAndEscalate() {
    try {
        const now = new Date();
        const twoDaysAgo   = new Date(now - 2 * 24 * 60 * 60 * 1000);
        const threeDaysAgo = new Date(now - 3 * 24 * 60 * 60 * 1000);
        const fortyEightHrsAgo = new Date(now - 48 * 60 * 60 * 1000);

        // ── 1. YELLOW: 2-day notify (log only, no status change) ─────────────
        const yellowComplaints = await prisma.complaint.findMany({
            where: {
                status: { in: ['PENDING', 'IN_PROGRESS'] },
                createdAt: { lte: twoDaysAgo, gt: threeDaysAgo },
                // Only log once: skip if a YELLOW log already exists today
                escalationLogs: {
                    none: {
                        escalationLevel: 'YELLOW',
                        createdAt: { gte: new Date(now - 24 * 60 * 60 * 1000) },
                    },
                },
            },
        });

        for (const complaint of yellowComplaints) {
            await prisma.escalationLog.create({
                data: {
                    complaintId: complaint.id,
                    escalationLevel: 'YELLOW',
                    message: `⚠️ Technician notified: complaint ${complaint.trackingId} is 2 days old and unresolved.`,
                },
            });
            console.log(`🔔 YELLOW alert logged for complaint ${complaint.trackingId}`);
        }

        // ── 2. RED: 3-day escalation (status → ESCALATED) ────────────────────
        const redComplaints = await prisma.complaint.findMany({
            where: {
                status: { in: ['PENDING', 'IN_PROGRESS'] },
                createdAt: { lte: threeDaysAgo },
            },
        });

        for (const complaint of redComplaints) {
            await prisma.complaint.update({
                where: { id: complaint.id },
                data: { status: 'ESCALATED' },
            });

            await prisma.escalationLog.create({
                data: {
                    complaintId: complaint.id,
                    escalationLevel: 'RED',
                    message: `🚨 Admin escalation: complaint ${complaint.trackingId} is 3+ days old and has been escalated.`,
                },
            });
            console.log(`⚠️  Escalated complaint ${complaint.trackingId}`);
        }

        // ── 3. 48-hr student confirmation timeout ─────────────────────────────
        // If technician resolved but student hasn't confirmed within 48 hrs
        const unconfirmedComplaints = await prisma.complaint.findMany({
            where: {
                status: 'RESOLVED_BY_TECHNICIAN',
                confirmedByStudent: false,
                resolvedAt: { lte: fortyEightHrsAgo },
            },
        });

        for (const complaint of unconfirmedComplaints) {
            await prisma.complaint.update({
                where: { id: complaint.id },
                data: { status: 'ESCALATED' },
            });

            await prisma.escalationLog.create({
                data: {
                    complaintId: complaint.id,
                    escalationLevel: 'RED',
                    message: `🔔 Admin escalation: complaint ${complaint.trackingId} was resolved but student did not confirm within 48 hours.`,
                },
            });
            console.log(`🔔 48hr timeout escalation for complaint ${complaint.trackingId}`);
        }

        const total = redComplaints.length + unconfirmedComplaints.length;
        if (total > 0) {
            console.log(`✅ Escalated ${total} complaint(s) in this cycle.`);
        }
    } catch (err) {
        console.error('Escalation check error:', err.message);
    }
}

/**
 * Auto-close logic:
 * If status = RESOLVED_BY_TECHNICIAN, confirmedByStudent = false, and 3+ days
 * have passed since resolvedAt → automatically confirm the complaint.
 */
async function autoCloseResolved() {
    try {
        const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);

        const staleResolved = await prisma.complaint.findMany({
            where: {
                status: 'RESOLVED_BY_TECHNICIAN',
                confirmedByStudent: false,
                resolvedAt: {
                    not: null,
                    lte: threeDaysAgo,
                },
            },
        });

        for (const complaint of staleResolved) {
            await prisma.complaint.update({
                where: { id: complaint.id },
                data: {
                    status: 'CONFIRMED_BY_STUDENT',
                    confirmedByStudent: true,
                },
            });
            console.log(`🔄 Auto-closed complaint ${complaint.trackingId} (3 days without student confirmation)`);
        }

        if (staleResolved.length > 0) {
            console.log(`✅ Auto-closed ${staleResolved.length} complaint(s).`);
        }
    } catch (err) {
        console.error('Auto-close check error:', err.message);
    }
}

module.exports = { calculateSLA, calculateDaysPending, getEscalationLevel, getEscalationColor, checkAndEscalate, autoCloseResolved };
