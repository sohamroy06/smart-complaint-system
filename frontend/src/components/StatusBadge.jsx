export function StatusBadge({ status, isUrgent }) {
    const map = {
        PENDING: 'badge-pending',
        IN_PROGRESS: 'badge-in-progress',
        RESOLVED_BY_TECHNICIAN: 'badge-resolved',
        CONFIRMED_BY_STUDENT: 'badge-confirmed',
        ESCALATED: 'badge-escalated',
    };
    const labels = {
        PENDING: 'Pending',
        IN_PROGRESS: 'In Progress',
        RESOLVED_BY_TECHNICIAN: 'Resolved',
        CONFIRMED_BY_STUDENT: 'Confirmed',
        ESCALATED: 'Escalated',
    };

    return (
        <span className={`badge ${isUrgent ? 'badge-urgent' : (map[status] || '')}`}>
            {isUrgent && '🚨 '}{labels[status] || status}
        </span>
    );
}

export function EscalationDot({ level }) {
    const colors = {
        GREEN: 'var(--secondary)',
        YELLOW: 'var(--warning)',
        RED: 'var(--danger)',
    };
    return (
        <span
            style={{
                display: 'inline-block', width: 10, height: 10, borderRadius: '50%',
                background: colors[level] || 'var(--on-surface-dim)',
                boxShadow: `0 0 8px ${colors[level] || 'var(--on-surface-dim)'}`,
            }}
            title={`SLA: ${level}`}
        />
    );
}

export function getRowClass(level, isUrgent) {
    if (isUrgent) return 'row-urgent';
    if (level === 'RED') return 'row-red';
    if (level === 'YELLOW') return 'row-yellow';
    return 'row-green';
}
