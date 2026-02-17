import { useState, useEffect } from 'react';
import api from '../api.js';
import { StatusBadge, EscalationDot, getRowClass } from '../components/StatusBadge.jsx';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend } from 'recharts';

const COLORS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function AdminDashboard() {
    const [complaints, setComplaints] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [tab, setTab] = useState('overview');
    const [statusFilter, setStatusFilter] = useState('');
    const [loading, setLoading] = useState(true);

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

    const formatDate = (d) => new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

    if (loading) return <div style={{ padding: '80px', textAlign: 'center', color: '#94a3b8' }}>Loading dashboard...</div>;

    return (
        <div style={{ maxWidth: '1300px', margin: '0 auto', padding: '32px 24px' }}>
            {/* Header */}
            <div className="animate-fadeInUp" style={{ marginBottom: '32px' }}>
                <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '8px' }}>Admin Dashboard</h1>
                <p style={{ color: '#94a3b8' }}>Overview of all hostel complaints and system analytics</p>
            </div>

            {/* Summary Cards */}
            {analytics && (
                <div className="animate-fadeInUp" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '32px' }}>
                    <SummaryCard label="Total Complaints" value={analytics.totalComplaints} color="#818cf8" icon="📋" />
                    <SummaryCard label="SLA Breached" value={analytics.slaBreachedCount} color="#f87171" icon="⚠️" />
                    <SummaryCard label="Avg Resolution" value={`${analytics.avgResolutionTimeHours}h`} color="#38bdf8" icon="⏱️" />
                    <SummaryCard label="Active Technicians" value={analytics.technicianPerformance?.length || 0} color="#34d399" icon="👷" />
                </div>
            )}

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '4px', marginBottom: '24px', background: 'rgba(30,41,59,.5)', padding: '4px', borderRadius: '12px', width: 'fit-content' }}>
                {['overview', 'complaints', 'analytics'].map((t) => (
                    <button key={t} onClick={() => setTab(t)}
                        style={{
                            padding: '10px 24px', borderRadius: '10px', border: 'none', cursor: 'pointer',
                            fontSize: '0.9rem', fontWeight: 600, transition: 'all .3s', textTransform: 'capitalize',
                            background: tab === t ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'transparent',
                            color: tab === t ? '#fff' : '#94a3b8',
                        }}>
                        {t}
                    </button>
                ))}
            </div>

            {/* Overview Tab */}
            {tab === 'overview' && analytics && (
                <div className="animate-fadeInUp">
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
                        {/* By Category */}
                        <div className="glass-card" style={{ padding: '24px' }}>
                            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '20px' }}>Complaints by Category</h3>
                            <ResponsiveContainer width="100%" height={250}>
                                <PieChart>
                                    <Pie data={analytics.byCategory} dataKey="count" nameKey="category" cx="50%" cy="50%"
                                        outerRadius={90} label={({ category, count }) => `${category} (${count})`}>
                                        {analytics.byCategory.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                    </Pie>
                                    <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #475569', borderRadius: '8px', color: '#f1f5f9' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>

                        {/* By Status */}
                        <div className="glass-card" style={{ padding: '24px' }}>
                            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '20px' }}>Complaints by Status</h3>
                            <ResponsiveContainer width="100%" height={250}>
                                <BarChart data={analytics.byStatus}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                    <XAxis dataKey="status" tick={{ fill: '#94a3b8', fontSize: 11 }} angle={-20} textAnchor="end" height={60} />
                                    <YAxis tick={{ fill: '#94a3b8' }} />
                                    <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #475569', borderRadius: '8px', color: '#f1f5f9' }} />
                                    <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Daily Trend */}
                    <div className="glass-card" style={{ padding: '24px', marginBottom: '24px' }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '20px' }}>Daily Complaint Trend (Last 30 Days)</h3>
                        <ResponsiveContainer width="100%" height={250}>
                            <LineChart data={analytics.dailyComplaintData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                                <YAxis tick={{ fill: '#94a3b8' }} />
                                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #475569', borderRadius: '8px', color: '#f1f5f9' }} />
                                <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#818cf8' }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Technician Performance */}
                    <div className="glass-card" style={{ padding: '24px' }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '20px' }}>Technician Performance</h3>
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={analytics.technicianPerformance}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                <XAxis dataKey="technicianName" tick={{ fill: '#94a3b8' }} />
                                <YAxis tick={{ fill: '#94a3b8' }} />
                                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #475569', borderRadius: '8px', color: '#f1f5f9' }} />
                                <Legend />
                                <Bar dataKey="totalComplaints" name="Total" fill="#6366f1" radius={[6, 6, 0, 0]} />
                                <Bar dataKey="resolvedComplaints" name="Resolved" fill="#10b981" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}

            {/* Complaints Tab */}
            {tab === 'complaints' && (
                <div className="animate-fadeInUp">
                    {/* Filters */}
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
                        {['', 'PENDING', 'IN_PROGRESS', 'ESCALATED', 'RESOLVED_BY_TECHNICIAN', 'CONFIRMED_BY_STUDENT'].map((s) => (
                            <button key={s} onClick={() => setStatusFilter(s)}
                                style={{
                                    padding: '8px 16px', borderRadius: '10px', border: 'none', cursor: 'pointer',
                                    fontSize: '0.82rem', fontWeight: 600, transition: 'all .3s',
                                    background: statusFilter === s ? 'rgba(99,102,241,.2)' : 'rgba(71,85,105,.2)',
                                    color: statusFilter === s ? '#818cf8' : '#94a3b8',
                                }}>
                                {s === '' ? 'All' : s.replace(/_/g, ' ')}
                            </button>
                        ))}
                    </div>

                    <div className="glass-card" style={{ padding: 0, overflow: 'auto' }}>
                        {complaints.length === 0 ? (
                            <div style={{ padding: '48px', textAlign: 'center', color: '#94a3b8' }}>No complaints found.</div>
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
                                        <th>Technician</th>
                                        <th>Submitted</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {complaints.map((c) => (
                                        <tr key={c.id} className={getRowClass(c.escalationLevel)}>
                                            <td><EscalationDot level={c.escalationLevel} /></td>
                                            <td style={{ fontFamily: 'monospace', fontWeight: 600, color: '#818cf8' }}>{c.trackingId}</td>
                                            <td>
                                                <div style={{ fontWeight: 500 }}>{c.studentName}</div>
                                                <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>{c.enrollmentNumber}</div>
                                            </td>
                                            <td>{c.hostel} / {c.roomNumber}</td>
                                            <td style={{ fontSize: '0.85rem', color: '#94a3b8' }}>{c.category}</td>
                                            <td>{c.issueType}</td>
                                            <td><StatusBadge status={c.status} /></td>
                                            <td style={{ fontSize: '0.85rem' }}>{c.assignedTechnician?.name || '—'}</td>
                                            <td style={{ fontSize: '0.85rem', color: '#94a3b8' }}>{formatDate(c.createdAt)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            )}

            {/* Analytics Tab */}
            {tab === 'analytics' && analytics && (
                <div className="animate-fadeInUp">
                    {/* Detailed Stats */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
                        {analytics.byStatus.map((s) => (
                            <div key={s.status} className="stat-card">
                                <div style={{ fontSize: '0.78rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase' }}>{s.status.replace(/_/g, ' ')}</div>
                                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#818cf8', marginTop: '8px' }}>{s.count}</div>
                            </div>
                        ))}
                    </div>

                    {/* Technician Table */}
                    <div className="glass-card" style={{ padding: '24px' }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '20px' }}>Technician Summary</h3>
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
                                        <td style={{ color: '#34d399' }}>{t.resolvedComplaints}</td>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <div style={{
                                                    flex: 1, height: '6px', borderRadius: '3px', background: 'rgba(71,85,105,.3)',
                                                    overflow: 'hidden',
                                                }}>
                                                    <div style={{
                                                        height: '100%', borderRadius: '3px',
                                                        background: 'linear-gradient(90deg, #10b981, #34d399)',
                                                        width: `${t.totalComplaints > 0 ? (t.resolvedComplaints / t.totalComplaints) * 100 : 0}%`,
                                                    }} />
                                                </div>
                                                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#34d399' }}>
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
    );
}

function SummaryCard({ label, value, color, icon }) {
    return (
        <div className="stat-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <div style={{ fontSize: '0.78rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</div>
                    <div style={{ fontSize: '2rem', fontWeight: 800, color, marginTop: '8px' }}>{value}</div>
                </div>
                <span style={{ fontSize: '1.8rem' }}>{icon}</span>
            </div>
        </div>
    );
}
