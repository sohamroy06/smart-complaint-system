import { useState, useEffect } from 'react';
import api, { toggleUrgentStatus } from '../api.js';
import { StatusBadge, EscalationDot, getRowClass } from '../components/StatusBadge.jsx';
import DaysPendingBadge from '../components/DaysPendingBadge.jsx';
import DashboardCard from '../components/DashboardCard.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend,
} from 'recharts';

const COLORS = ['#3BBFFA', '#69F6B8', '#FFB547', '#FF5C5C', '#FF8439', '#A78BFA'];

export default function AdminDashboard() {
    const [complaints, setComplaints] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [tab, setTab] = useState('overview');
    const [statusFilter, setStatusFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const [togglingUrgent, setTogglingUrgent] = useState(null);

    const fetchData = async () => {
        try {
            const [compRes, anaRes] = await Promise.all([
                api.get('/admin/complaints', { params: statusFilter ? { status: statusFilter } : {} }),
                api.get('/admin/analytics'),
            ]);
            setComplaints(compRes.data);
            setAnalytics(anaRes.data);
        } catch (err) {
            console.error('Failed to fetch data:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, [statusFilter]);

    const handleToggleUrgent = async (id) => {
        setTogglingUrgent(id);
        try {
            await toggleUrgentStatus(id);
            fetchData();
        } catch (err) {
            alert('Failed to toggle urgent status.');
        } finally {
            setTogglingUrgent(null);
        }
    };

    const formatDate = (d) => new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

    if (loading) return <LoadingSpinner message="Loading dashboard..." />;

    const chartTooltipStyle = {
        contentStyle: {
            background: 'var(--surface-container)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            color: 'var(--on-surface)',
        },
    };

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
                        Admin Console
                    </div>
                    <div style={{
                        fontSize: '0.72rem', color: 'var(--on-surface-dim)',
                        fontWeight: 600, textTransform: 'uppercase',
                        letterSpacing: '1.5px', marginTop: '4px',
                    }}>
                        Campus Operations
                    </div>
                </div>

                <nav style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    {[
                        { id: 'overview',   icon: '📊', label: 'Overview' },
                        { id: 'complaints', icon: '📋', label: 'All Complaints' },
                        { id: 'analytics',  icon: '📈', label: 'Analytics' },
                    ].map((item) => (
                        <button key={item.id}
                            className={`sidebar-link ${tab === item.id ? 'active' : ''}`}
                            onClick={() => setTab(item.id)}>
                            {item.icon} {item.label}
                        </button>
                    ))}
                </nav>
            </aside>

            {/* Main content */}
            <div className="dashboard-main" style={{ flex: 1, padding: '32px', overflow: 'auto' }}>
                {/* Header */}
                <div className="animate-fadeInUp" style={{ marginBottom: '28px' }}>
                    <h1 className="font-display" style={{
                        fontSize: '2rem', fontWeight: 800, marginBottom: '8px',
                    }}>
                        Admin Dashboard
                    </h1>
                    <p style={{ color: 'var(--on-surface-muted)', fontSize: '0.9rem' }}>
                        Overview of all hostel complaints and system analytics
                    </p>
                </div>

                {/* Summary Cards */}
                {analytics && (
                    <div className="animate-fadeInUp dashboard-stats-grid" style={{
                        display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
                        gap: '14px', marginBottom: '28px',
                    }}>
                        <DashboardCard label="Total Complaints" value={analytics.totalComplaints} icon="📋" variant="primary" />
                        <DashboardCard label="SLA Breached" value={analytics.slaBreachedCount} icon="⚠️" variant="danger" />
                        <DashboardCard label="Avg Resolution" value={`${analytics.avgResolutionTimeHours}h`} icon="⏱️" variant="primary" />
                        <DashboardCard label="Urgent" value={analytics.urgentCount || 0} icon="🚨" variant="danger" />
                    </div>
                )}

                {/* ══════ Overview Tab ══════ */}
                {tab === 'overview' && analytics && (
                    <div className="animate-fadeInUp">
                        <div className="dashboard-overview-grid" style={{
                            display: 'grid', gridTemplateColumns: '1fr 1fr',
                            gap: '20px', marginBottom: '20px',
                        }}>
                            {/* By Category */}
                            <div className="glass-card-static" style={{ padding: '24px' }}>
                                <h3 style={{
                                    fontSize: '0.95rem', fontWeight: 700, marginBottom: '20px',
                                }}>Complaints by Category</h3>
                                <ResponsiveContainer width="100%" height={250}>
                                    <PieChart>
                                        <Pie data={analytics.byCategory} dataKey="count" nameKey="category"
                                            cx="50%" cy="50%" outerRadius={90}
                                            label={({ category, count }) => `${category} (${count})`}>
                                            {analytics.byCategory.map((_, i) => (
                                                <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip {...chartTooltipStyle} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>

                            {/* By Status */}
                            <div className="glass-card-static" style={{ padding: '24px' }}>
                                <h3 style={{
                                    fontSize: '0.95rem', fontWeight: 700, marginBottom: '20px',
                                }}>Complaints by Status</h3>
                                <ResponsiveContainer width="100%" height={250}>
                                    <BarChart data={analytics.byStatus}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(59,191,250,0.06)" />
                                        <XAxis dataKey="status" tick={{ fill: 'var(--on-surface-dim)', fontSize: 10 }}
                                            angle={-20} textAnchor="end" height={60} />
                                        <YAxis tick={{ fill: 'var(--on-surface-dim)' }} />
                                        <Tooltip {...chartTooltipStyle} />
                                        <Bar dataKey="count" fill="#3BBFFA" radius={[6, 6, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Daily Trend */}
                        <div className="glass-card-static" style={{ padding: '24px', marginBottom: '20px' }}>
                            <h3 style={{
                                fontSize: '0.95rem', fontWeight: 700, marginBottom: '20px',
                            }}>Daily Complaint Trend (Last 30 Days)</h3>
                            <ResponsiveContainer width="100%" height={250}>
                                <LineChart data={analytics.dailyComplaintData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(59,191,250,0.06)" />
                                    <XAxis dataKey="date" tick={{ fill: 'var(--on-surface-dim)', fontSize: 10 }} />
                                    <YAxis tick={{ fill: 'var(--on-surface-dim)' }} />
                                    <Tooltip {...chartTooltipStyle} />
                                    <Line type="monotone" dataKey="count" stroke="#3BBFFA"
                                        strokeWidth={2} dot={{ fill: '#3BBFFA', r: 3 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Technician Performance */}
                        <div className="glass-card-static" style={{ padding: '24px' }}>
                            <h3 style={{
                                fontSize: '0.95rem', fontWeight: 700, marginBottom: '20px',
                            }}>Technician Performance</h3>
                            <ResponsiveContainer width="100%" height={250}>
                                <BarChart data={analytics.technicianPerformance}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(59,191,250,0.06)" />
                                    <XAxis dataKey="technicianName" tick={{ fill: 'var(--on-surface-dim)' }} />
                                    <YAxis tick={{ fill: 'var(--on-surface-dim)' }} />
                                    <Tooltip {...chartTooltipStyle} />
                                    <Legend />
                                    <Bar dataKey="totalComplaints" name="Total" fill="#3BBFFA" radius={[6, 6, 0, 0]} />
                                    <Bar dataKey="resolvedComplaints" name="Resolved" fill="#69F6B8" radius={[6, 6, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}

                {/* ══════ Complaints Tab ══════ */}
                {tab === 'complaints' && (
                    <div className="animate-fadeInUp">
                        {/* Filters */}
                        <div style={{
                            display: 'flex', gap: '6px', marginBottom: '20px', flexWrap: 'wrap',
                        }}>
                            {['', 'PENDING', 'IN_PROGRESS', 'ESCALATED', 'RESOLVED_BY_TECHNICIAN', 'CONFIRMED_BY_STUDENT'].map((s) => (
                                <button key={s} onClick={() => setStatusFilter(s)} style={{
                                    padding: '8px 18px', borderRadius: 'var(--radius)',
                                    border: 'none', cursor: 'pointer',
                                    fontSize: '0.82rem', fontWeight: 600,
                                    transition: 'all .25s',
                                    fontFamily: "'Inter', sans-serif",
                                    background: statusFilter === s ? 'rgba(59,191,250,0.1)' : 'var(--surface-container)',
                                    color: statusFilter === s ? 'var(--primary)' : 'var(--on-surface-dim)',
                                }}>
                                    {s === '' ? 'All' : s.replace(/_/g, ' ')}
                                </button>
                            ))}
                        </div>

                        <div className="glass-card-static" style={{ padding: 0, overflow: 'auto' }}>
                            {complaints.length === 0 ? (
                                <EmptyState icon="📭" title="No complaints found" message="Try adjusting the filter." />
                            ) : (
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            <th>SLA</th>
                                            <th>Tracking ID</th>
                                            <th>Student</th>
                                            <th>Hostel / Room</th>
                                            <th>Category</th>
                                            <th>Issue</th>
                                            <th>Status</th>
                                            <th>Days</th>
                                            <th>Technician</th>
                                            <th>Urgent</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {complaints.map((c) => (
                                            <tr key={c.id} className={getRowClass(c.escalationLevel, c.isUrgent)}>
                                                <td><EscalationDot level={c.escalationLevel} /></td>
                                                <td style={{
                                                    fontFamily: 'monospace', fontWeight: 700,
                                                    color: 'var(--primary)', fontSize: '0.85rem',
                                                }}>{c.trackingId}</td>
                                                <td>
                                                    <div style={{ fontWeight: 600 }}>{c.studentName}</div>
                                                    <div style={{ fontSize: '0.72rem', color: 'var(--on-surface-dim)' }}>{c.enrollmentNumber}</div>
                                                </td>
                                                <td>{c.hostel} / {c.roomNumber}</td>
                                                <td style={{ fontSize: '0.82rem', color: 'var(--on-surface-muted)' }}>{c.category}</td>
                                                <td>{c.issueType}</td>
                                                <td><StatusBadge status={c.status} isUrgent={c.isUrgent} /></td>
                                                <td><DaysPendingBadge createdAt={c.createdAt} /></td>
                                                <td style={{ fontSize: '0.82rem' }}>{c.assignedTechnician?.name || '—'}</td>
                                                <td>
                                                    <button
                                                        onClick={() => handleToggleUrgent(c.id)}
                                                        disabled={togglingUrgent === c.id}
                                                        className={c.isUrgent ? 'btn-danger' : 'btn-ghost'}
                                                        style={{ fontSize: '0.72rem', padding: '5px 10px' }}
                                                    >
                                                        {c.isUrgent ? '🚨 Urgent' : '⚡ Mark'}
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                )}

                {/* ══════ Analytics Tab ══════ */}
                {tab === 'analytics' && analytics && (
                    <div className="animate-fadeInUp">
                        {/* Status breakdowns */}
                        <div style={{
                            display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
                            gap: '14px', marginBottom: '24px',
                        }}>
                            {analytics.byStatus.map((s) => (
                                <div key={s.status} className="stat-card stat-card-primary">
                                    <div style={{
                                        fontSize: '0.72rem', color: 'var(--on-surface-dim)',
                                        fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px',
                                    }}>{s.status.replace(/_/g, ' ')}</div>
                                    <div style={{
                                        fontSize: '1.8rem', fontWeight: 900,
                                        color: 'var(--primary)', marginTop: '8px',
                                        fontFamily: "'Manrope', sans-serif",
                                    }}>{s.count}</div>
                                </div>
                            ))}
                        </div>

                        {/* Technician Table */}
                        <div className="glass-card-static" style={{ padding: '24px' }}>
                            <h3 style={{
                                fontSize: '0.95rem', fontWeight: 700, marginBottom: '20px',
                            }}>Technician Summary</h3>
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Technician</th>
                                        <th>Total Assigned</th>
                                        <th>Resolved</th>
                                        <th>Resolution Rate</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {analytics.technicianPerformance.map((t) => (
                                        <tr key={t.technicianId}>
                                            <td style={{ fontWeight: 600 }}>{t.technicianName}</td>
                                            <td>{t.totalComplaints}</td>
                                            <td style={{ color: 'var(--secondary)' }}>{t.resolvedComplaints}</td>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                    <div style={{
                                                        flex: 1, height: '6px', borderRadius: '3px',
                                                        background: 'var(--surface-high)', overflow: 'hidden',
                                                    }}>
                                                        <div style={{
                                                            height: '100%', borderRadius: '3px',
                                                            background: 'linear-gradient(90deg, var(--secondary), var(--secondary-dim))',
                                                            width: `${t.totalComplaints > 0 ? (t.resolvedComplaints / t.totalComplaints) * 100 : 0}%`,
                                                        }} />
                                                    </div>
                                                    <span style={{
                                                        fontSize: '0.82rem', fontWeight: 700,
                                                        color: 'var(--secondary)',
                                                    }}>
                                                        {t.totalComplaints > 0 ? Math.round((t.resolvedComplaints / t.totalComplaints) * 100) : 0}%
                                                    </span>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
