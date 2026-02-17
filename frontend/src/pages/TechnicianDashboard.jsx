import { useState, useEffect } from 'react';
import api from '../api.js';
import { StatusBadge, EscalationDot, getRowClass } from '../components/StatusBadge.jsx';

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
    };

    const formatDate = (d) => new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px 24px' }}>
            {/* Header */}
            <div className="animate-fadeInUp" style={{ marginBottom: '36px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '10px' }}>
                    <div style={{
                        width: '52px', height: '52px', borderRadius: '16px',
                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '24px', boxShadow: '0 8px 24px rgba(99,102,241,.3)',
                    }}>⚙️</div>
                    <div>
                        <h1 style={{ fontSize: '1.9rem', fontWeight: 900, marginBottom: '4px' }}>
                            Welcome, {user.name} 👋
                        </h1>
                        <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
                            Technician Dashboard — <span style={{ color: '#818cf8', fontWeight: 600 }}>{user.category_specialization}</span> specialist
                        </p>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="animate-fadeInUp" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '32px' }}>
                <StatCard label="Total Assigned" value={counts.total} color="#818cf8" icon="📋" />
                <StatCard label="Pending" value={counts.pending} color="#fbbf24" icon="⏳" />
                <StatCard label="In Progress" value={counts.inProgress} color="#38bdf8" icon="🔨" />
                <StatCard label="Escalated" value={counts.escalated} color="#f87171" icon="⚠️" />
            </div>

            {/* Filters */}
            <div className="animate-fadeInUp" style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
                {STATUS_FILTERS.map((s) => (
                    <button key={s} onClick={() => setFilter(s)}
                        style={{
                            padding: '9px 20px', borderRadius: '12px', border: 'none', cursor: 'pointer',
                            fontSize: '0.84rem', fontWeight: 600, transition: 'all .3s',
                            background: filter === s ? 'rgba(99,102,241,.15)' : 'rgba(21,27,46,.6)',
                            color: filter === s ? '#818cf8' : '#64748b',
                            borderWidth: '1px', borderStyle: 'solid',
                            borderColor: filter === s ? 'rgba(99,102,241,.3)' : 'rgba(99,102,241,.08)',
                        }}>
                        {s === 'ALL' ? 'All' : s.replace(/_/g, ' ')}
                    </button>
                ))}
            </div>

            {/* Table */}
            <div className="glass-card animate-fadeInUp" style={{ padding: '0', overflow: 'auto' }}>
                {loading ? (
                    <div style={{ padding: '48px', textAlign: 'center', color: '#94a3b8' }}>Loading...</div>
                ) : complaints.length === 0 ? (
                    <div style={{ padding: '60px', textAlign: 'center' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '12px' }}>📭</div>
                        <div style={{ color: '#64748b' }}>No complaints found for this filter.</div>
                    </div>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>SLA</th>
                                <th>Tracking ID</th>
                                <th>Student</th>
                                <th>Hostel / Room</th>
                                <th>Issue</th>
                                <th>Status</th>
                                <th>Submitted</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {complaints.map((c) => (
                                <tr key={c.id} className={getRowClass(c.escalationLevel)}>
                                    <td><EscalationDot level={c.escalationLevel} /></td>
                                    <td style={{ fontFamily: 'monospace', fontWeight: 700, color: '#818cf8', fontSize: '0.88rem' }}>{c.trackingId}</td>
                                    <td>
                                        <div style={{ fontWeight: 600 }}>{c.studentName}</div>
                                        <div style={{ fontSize: '0.78rem', color: '#4b5563' }}>{c.enrollmentNumber}</div>
                                    </td>
                                    <td>{c.hostel} / {c.roomNumber}</td>
                                    <td>
                                        <div style={{ fontSize: '0.78rem', color: '#4b5563' }}>{c.category}</div>
                                        <div style={{ fontWeight: 500 }}>{c.issueType}</div>
                                    </td>
                                    <td><StatusBadge status={c.status} /></td>
                                    <td style={{ fontSize: '0.85rem', color: '#64748b' }}>{formatDate(c.createdAt)}</td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '6px' }}>
                                            {(c.status === 'PENDING' || c.status === 'ESCALATED') && (
                                                <button onClick={() => updateStatus(c.id, 'IN_PROGRESS')}
                                                    disabled={updating === c.id}
                                                    style={{
                                                        padding: '7px 16px', borderRadius: '10px', border: 'none',
                                                        background: 'rgba(14,165,233,.12)', color: '#38bdf8',
                                                        fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer',
                                                        transition: 'all .25s',
                                                    }}>▶ Start</button>
                                            )}
                                            {c.status === 'IN_PROGRESS' && (
                                                <button onClick={() => updateStatus(c.id, 'RESOLVED_BY_TECHNICIAN')}
                                                    disabled={updating === c.id}
                                                    style={{
                                                        padding: '7px 16px', borderRadius: '10px', border: 'none',
                                                        background: 'rgba(16,185,129,.12)', color: '#34d399',
                                                        fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer',
                                                        transition: 'all .25s',
                                                    }}>✓ Resolve</button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

function StatCard({ label, value, color, icon }) {
    return (
        <div className="stat-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.6px' }}>{label}</div>
                    <div style={{ fontSize: '2.2rem', fontWeight: 900, color, marginTop: '8px' }}>{value}</div>
                </div>
                <span style={{ fontSize: '1.6rem', opacity: 0.7 }}>{icon}</span>
            </div>
        </div>
    );
}
