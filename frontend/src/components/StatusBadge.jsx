export function StatusBadge({ status }) {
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
    return <span className={`badge ${map[status] || ''}`}>{labels[status] || status}</span>;
}

export function EscalationDot({ level }) {
    const colors = {
        GREEN: '#10b981',
        YELLOW: '#f59e0b',
        RED: '#ef4444',
    };
    return (
        <span style={{
            display: 'inline-block', width: 12, height: 12, borderRadius: '50%',
            background: colors[level] || '#6b7280',
            boxShadow: `0 0 8px ${colors[level] || '#6b7280'}60`,
        }} title={`SLA: ${level}`} />
    );
}

export function getRowClass(level) {
    if (level === 'RED') return 'row-red';
    if (level === 'YELLOW') return 'row-yellow';
    return 'row-green';
}
