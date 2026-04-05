import { useState, useEffect } from 'react';
import api from '../api.js';
import { StatusBadge, EscalationDot, getRowClass } from '../components/StatusBadge.jsx';
import DaysPendingBadge from '../components/DaysPendingBadge.jsx';
import DashboardCard from '../components/DashboardCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

const STATUS_FILTERS = ['ALL', 'PENDING', 'IN_PROGRESS', 'ESCALATED', 'RESOLVED_BY_TECHNICIAN', 'CONFIRMED_BY_STUDENT'];

export default function TechnicianDashboard() {
    const [complaints, setComplaints] = useState([]);
    const [filter, setFilter] = useState('ALL');
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(null);
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const fetchComplaints = async () => {
        try {
            const params = filter !== 'ALL' ? { status: filter } : {};
            const res = await api.get('/technician/complaints', { params });
            setComplaints(res.data);
        } catch (err) {
            console.error('Failed to fetch complaints:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchComplaints(); }, [filter]);

    const updateStatus = async (id, status) => {
        setUpdating(id);
        try {
            await api.patch(`/technician/complaints/${id}`, { status });
            fetchComplaints();
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to update.');
        } finally {
            setUpdating(null);
        }
    };

    const counts = {
        total: complaints.length,
        pending: complaints.filter(c => c.status === 'PENDING').length,
        inProgress: complaints.filter(c => c.status === 'IN_PROGRESS').length,
        escalated: complaints.filter(c => c.status === 'ESCALATED').length,
        urgent: complaints.filter(c => c.isUrgent).length,
    };

    const formatDate = (d) => new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

    return (
        <div className="dashboard-layout" style={{ display: 'flex', minHeight: 'calc(100vh - 72px)' }}>
            {/* Sidebar */}
            <aside className="dashboard-sidebar" style={{
                width: '240px', background: 'var(--surface-variant)',
                padding: '28px 0', flexShrink: 0,
                borderRight: '1px solid var(--border)',
            }}>
                <div style={{ padding: '0 24px', marginBottom: '32px' }}>
                    <div style={{
                        fontSize: '1.1rem', fontWeight: 800,
                        color: 'var(--primary)',
                        fontFamily: "'Manrope', sans-serif",
                    }}>
                        Tech Operations
                    </div>
                    <div style={{
                        fontSize: '0.72rem', color: 'var(--on-surface-dim)',
                        fontWeight: 600, textTransform: 'uppercase',
                        letterSpacing: '1.5px', marginTop: '4px',
                    }}>
                        {user.category_specialization}
                    </div>
                </div>

                <nav style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <button className="sidebar-link active">
                        📋 Issue Queue
                    </button>
                </nav>
            </aside>

            {/* Main content */}
            <div className="dashboard-main" style={{ flex: 1, padding: '32px', overflow: 'auto' }}>
                {/* Header */}
                <div className="animate-fadeInUp" style={{ marginBottom: '28px' }}>
                    <div style={{
                        fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase',
                        letterSpacing: '2px', color: 'var(--primary)', marginBottom: '8px',
                    }}>
                        SYSTEM OF RECORD
                    </div>
                    <h1 className="font-display" style={{
                        fontSize: '2rem', fontWeight: 800, marginBottom: '8px',
                    }}>
                        Active Issue Queue
                    </h1>
                    <p style={{ color: 'var(--on-surface-muted)', fontSize: '0.9rem' }}>
                        Welcome, {user.name} 👋 — Manage assigned technical tasks and maintenance requests.
                    </p>
                </div>

                {/* Stats */}
                <div className="animate-fadeInUp dashboard-stats-grid" style={{
                    display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
                    gap: '14px', marginBottom: '28px',
                }}>
                    <DashboardCard label="Total Assigned" value={counts.total} icon="📋" variant="primary" />
                    <DashboardCard label="Pending" value={counts.pending} icon="⏳" variant="warning" />
                    <DashboardCard label="In Progress" value={counts.inProgress} icon="🔨" variant="primary" />
                    <DashboardCard label="High Priority" value={counts.escalated + counts.urgent} icon="❗" variant="danger" />
                </div>

                {/* Filters */}
                <div className="animate-fadeInUp" style={{
                    display: 'flex', gap: '6px', marginBottom: '22px', flexWrap: 'wrap',
                }}>
                    {STATUS_FILTERS.map((s) => (
                        <button key={s} onClick={() => setFilter(s)} style={{
                            padding: '8px 18px', borderRadius: 'var(--radius)',
                            border: 'none', cursor: 'pointer',
                            fontSize: '0.82rem', fontWeight: 600,
                            transition: 'all .25s',
                            fontFamily: "'Inter', sans-serif",
                            background: filter === s ? 'rgba(59,191,250,0.1)' : 'var(--surface-container)',
                            color: filter === s ? 'var(--primary)' : 'var(--on-surface-dim)',
                        }}>
                            {s === 'ALL' ? 'All' : s.replace(/_/g, ' ')}
                        </button>
                    ))}
                </div>

                {/* Complaints list */}
                <div className="animate-fadeInUp">
                    {loading ? (
                        <LoadingSpinner message="Loading complaints..." />
                    ) : complaints.length === 0 ? (
                        <EmptyState icon="📭" title="No complaints found"
                            message="No complaints match this filter." />
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {complaints.map((c) => (
                                <div key={c.id} className="glass-card" style={{
                                    padding: '20px 24px',
                                    borderLeft: c.isUrgent ? '3px solid var(--danger)' : `3px solid ${c.escalationColor}`,
                                    background: c.isUrgent ? 'rgba(255,92,92,0.03)' : undefined,
                                }}>
                                    <div style={{
                                        display: 'flex', alignItems: 'flex-start',
                                        justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px',
                                    }}>
                                        <div style={{ flex: 1, minWidth: '200px' }}>
                                            <div style={{
                                                display: 'flex', alignItems: 'center',
                                                gap: '8px', marginBottom: '6px', flexWrap: 'wrap',
                                            }}>
                                                <StatusBadge status={c.status} isUrgent={c.isUrgent} />
                                                <span style={{
                                                    fontSize: '0.78rem', color: 'var(--on-surface-dim)',
                                                    fontFamily: 'monospace',
                                                }}>
                                                    TICKET {c.trackingId}
                                                </span>
                                            </div>
                                            <div style={{
                                                fontSize: '1.05rem', fontWeight: 700,
                                                marginBottom: '4px',
                                            }}>
                                                {c.issueType}
                                            </div>
                                            <div style={{
                                                fontSize: '0.82rem', color: 'var(--on-surface-muted)',
                                                display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap',
                                            }}>
                                                <span>👤 {c.studentName}</span>
                                                <span>🏠 {c.hostel} · {c.roomNumber}</span>
                                                {c.phoneNumber && (
                                                    <a href={`tel:${c.phoneNumber}`} style={{
                                                        color: 'var(--primary)', textDecoration: 'none',
                                                        fontSize: '0.78rem', fontWeight: 600,
                                                    }}>
                                                        📞 Call
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                        <div style={{
                                            display: 'flex', alignItems: 'center', gap: '10px',
                                        }}>
                                            <DaysPendingBadge createdAt={c.createdAt} />
                                            <div style={{ display: 'flex', gap: '6px' }}>
                                                {(c.status === 'PENDING' || c.status === 'ESCALATED') && (
                                                    <button onClick={() => updateStatus(c.id, 'IN_PROGRESS')}
                                                        disabled={updating === c.id}
                                                        className="btn-primary"
                                                        style={{ padding: '7px 16px', fontSize: '0.78rem' }}>
                                                        ▶ Start
                                                    </button>
                                                )}
                                                {c.status === 'IN_PROGRESS' && (
                                                    <button onClick={() => updateStatus(c.id, 'RESOLVED_BY_TECHNICIAN')}
                                                        disabled={updating === c.id}
                                                        className="btn-success"
                                                        style={{ padding: '7px 16px', fontSize: '0.78rem' }}>
                                                        ✓ Resolve
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
