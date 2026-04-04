import { StatusBadge } from './StatusBadge.jsx';
import DaysPendingBadge from './DaysPendingBadge.jsx';
import HostelBadge from './HostelBadge.jsx';
import UrgentBadge from './UrgentBadge.jsx';

/**
 * Reusable ComplaintCard — used across tracking, dashboard, etc.
 */
export default function ComplaintCard({ complaint, formatDate, actions, showPhone = false }) {
    const isUrgent = complaint.isUrgent;

    return (
        <div
            className="glass-card"
            style={{
                padding: '22px 26px',
                borderLeft: isUrgent ? '3px solid var(--danger)' : 'none',
                background: isUrgent ? 'rgba(255, 92, 92, 0.03)' : undefined,
            }}
        >
            {/* Header row */}
            <div style={{
                display: 'flex', justifyContent: 'space-between',
                alignItems: 'flex-start', marginBottom: '14px',
                flexWrap: 'wrap', gap: '10px',
            }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                        <span style={{
                            fontSize: '1.05rem', fontWeight: 900,
                            letterSpacing: '2px', color: 'var(--primary)',
                            fontFamily: 'monospace',
                        }}>
                            {complaint.trackingId}
                        </span>
                        {isUrgent && <UrgentBadge />}
                    </div>
                    <div style={{
                        fontSize: '0.8rem', color: 'var(--on-surface-dim)',
                    }}>
                        {formatDate ? formatDate(complaint.createdAt) : new Date(complaint.createdAt).toLocaleDateString()}
                    </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <DaysPendingBadge createdAt={complaint.createdAt} />
                    <StatusBadge status={complaint.status} isUrgent={isUrgent} />
                </div>
            </div>

            {/* Issue info */}
            <div style={{
                fontSize: '0.95rem', fontWeight: 600,
                color: 'var(--on-surface)', marginBottom: '12px',
            }}>
                {complaint.issueType}
            </div>

            {/* Meta row */}
            <div style={{
                display: 'flex', flexWrap: 'wrap', gap: '10px',
                alignItems: 'center', marginBottom: actions ? '14px' : 0,
            }}>
                <span style={{
                    fontSize: '0.78rem', fontWeight: 600,
                    color: 'var(--on-surface-muted)',
                    display: 'flex', alignItems: 'center', gap: '4px',
                }}>
                    👤 {complaint.studentName}
                </span>
                <HostelBadge hostel={complaint.hostel} roomNumber={complaint.roomNumber} />
                <span style={{
                    fontSize: '0.75rem', padding: '3px 10px',
                    borderRadius: '10px', fontWeight: 600,
                    background: 'rgba(59,191,250,0.06)',
                    color: 'var(--on-surface-muted)',
                }}>
                    📂 {complaint.category}
                </span>
                {complaint.assignedTechnician && (
                    <span style={{
                        fontSize: '0.75rem', padding: '3px 10px',
                        borderRadius: '10px', fontWeight: 600,
                        background: 'rgba(105,246,184,0.06)',
                        color: 'var(--secondary)',
                    }}>
                        👷 {complaint.assignedTechnician.name}
                    </span>
                )}
                {showPhone && complaint.phoneNumber && (
                    <a
                        href={`tel:${complaint.phoneNumber}`}
                        style={{
                            display: 'inline-flex', alignItems: 'center', gap: '4px',
                            fontSize: '0.75rem', padding: '3px 10px',
                            borderRadius: '10px', fontWeight: 600,
                            background: 'rgba(59,191,250,0.08)',
                            color: 'var(--primary)',
                            textDecoration: 'none',
                            transition: 'all 0.2s',
                        }}
                    >
                        📞 Call {complaint.phoneNumber}
                    </a>
                )}
            </div>

            {/* Actions slot */}
            {actions && (
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {actions}
                </div>
            )}
        </div>
    );
}
