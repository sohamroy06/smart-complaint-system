import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api.js';
import { StatusBadge, EscalationDot } from '../components/StatusBadge.jsx';

export default function TrackComplaint() {
    const [searchParams] = useSearchParams();
    const [trackingId, setTrackingId] = useState(searchParams.get('id') || '');
    const [complaint, setComplaint] = useState(null);
    const [loading, setLoading] = useState(false);
    const [confirming, setConfirming] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (searchParams.get('id')) handleTrack();
    }, []);

    const handleTrack = async (e) => {
        if (e) e.preventDefault();
        if (!trackingId.trim()) return;
        setLoading(true);
        setError('');
        setComplaint(null);
        try {
            const res = await api.get(`/complaints/track/${trackingId.trim()}`);
            setComplaint(res.data);
        } catch (err) {
            setError(err.response?.data?.error || 'Complaint not found.');
        } finally {
            setLoading(false);
        }
    };

    const handleConfirm = async () => {
        setConfirming(true);
        setMessage('');
        try {
            await api.post(`/complaints/${complaint.id}/confirm`);
            setMessage('✅ Resolution confirmed. Thank you!');
            const res = await api.get(`/complaints/track/${trackingId.trim()}`);
            setComplaint(res.data);
        } catch (err) {
            setMessage(err.response?.data?.error || 'Failed to confirm.');
        } finally {
            setConfirming(false);
        }
    };

    const formatDate = (d) => new Date(d).toLocaleString('en-IN', {
        dateStyle: 'medium', timeStyle: 'short',
    });

    const STATUS_STEPS = ['PENDING', 'IN_PROGRESS', 'RESOLVED_BY_TECHNICIAN', 'CONFIRMED_BY_STUDENT'];
    const STATUS_LABELS = { PENDING: 'Submitted', IN_PROGRESS: 'In Progress', RESOLVED_BY_TECHNICIAN: 'Resolved', CONFIRMED_BY_STUDENT: 'Confirmed' };
    const STATUS_ICONS = { PENDING: '📋', IN_PROGRESS: '🔨', RESOLVED_BY_TECHNICIAN: '✅', CONFIRMED_BY_STUDENT: '🎉' };

    const getStepIndex = (status) => {
        const idx = STATUS_STEPS.indexOf(status);
        return idx >= 0 ? idx : (status === 'ESCALATED' ? 0 : -1);
    };

    return (
        <div style={{ maxWidth: '720px', margin: '0 auto', padding: '40px 24px' }}>
            <div className="animate-fadeInUp" style={{ textAlign: 'center', marginBottom: '40px' }}>
                <div className="animate-float" style={{
                    width: '76px', height: '76px', borderRadius: '22px', margin: '0 auto 22px',
                    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '34px', boxShadow: '0 12px 40px rgba(99,102,241,.35)',
                }}>🔍</div>
                <h1 style={{
                    fontSize: '2.2rem', fontWeight: 900, marginBottom: '12px',
                    background: 'linear-gradient(135deg, #818cf8, #6366f1)',
                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
                }}>
                    Track Your Complaint
                </h1>
                <p style={{ color: '#64748b', fontSize: '0.95rem' }}>Enter your tracking ID to check the current status</p>
            </div>

            {/* Search */}
            <form onSubmit={handleTrack} style={{ display: 'flex', gap: '12px', marginBottom: '32px' }} className="animate-fadeInUp">
                <input className="input-field" placeholder="Enter Tracking ID (e.g. TRK-ABC123)"
                    value={trackingId} onChange={(e) => setTrackingId(e.target.value.toUpperCase())}
                    style={{ flex: 1, fontSize: '1.05rem', letterSpacing: '1.5px', fontWeight: 600 }} />
                <button type="submit" className="btn-primary" disabled={loading} style={{ whiteSpace: 'nowrap' }}>
                    {loading ? 'Searching...' : '🔍 Track'}
                </button>
            </form>

            {error && (
                <div className="animate-fadeInUp" style={{
                    padding: '18px 22px', borderRadius: '14px',
                    background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.2)',
                    color: '#f87171', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                }}>
                    <span style={{ fontSize: '1.2rem' }}>😕</span> {error}
                </div>
            )}

            {message && (
                <div className="animate-fadeInUp" style={{
                    padding: '18px 22px', borderRadius: '14px', marginBottom: '20px',
                    background: 'rgba(16,185,129,.08)', border: '1px solid rgba(16,185,129,.2)',
                    color: '#34d399', textAlign: 'center', fontWeight: 600,
                }}>{message}</div>
            )}

            {/* Complaint Details */}
            {complaint && (
                <div className="glass-card animate-fadeInUp" style={{ padding: '36px' }}>
                    {/* Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap', gap: '14px' }}>
                        <div>
                            <div style={{ fontSize: '0.78rem', color: '#4b5563', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Tracking ID</div>
                            <div style={{ fontSize: '1.5rem', fontWeight: 900, letterSpacing: '3px', color: '#818cf8' }}>{complaint.trackingId}</div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <EscalationDot level={complaint.escalationLevel} />
                            <StatusBadge status={complaint.status} />
                        </div>
                    </div>

                    {/* Progress Steps */}
                    {complaint.status !== 'ESCALATED' && (
                        <div style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                            marginBottom: '28px', padding: '20px', borderRadius: '14px',
                            background: 'rgba(10,14,26,.5)', border: '1px solid rgba(99,102,241,.08)',
                        }}>
                            {STATUS_STEPS.map((s, i) => (
                                <div key={s} style={{ display: 'flex', alignItems: 'center', flex: i < STATUS_STEPS.length - 1 ? 1 : 'none' }}>
                                    <div style={{
                                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
                                        minWidth: '60px',
                                    }}>
                                        <div style={{
                                            width: '32px', height: '32px', borderRadius: '50%',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            fontSize: '14px',
                                            background: getStepIndex(complaint.status) >= i
                                                ? 'linear-gradient(135deg, #6366f1, #8b5cf6)'
                                                : 'rgba(30,41,59,.8)',
                                            border: getStepIndex(complaint.status) >= i ? 'none' : '2px solid rgba(71,85,105,.3)',
                                            boxShadow: getStepIndex(complaint.status) >= i ? '0 4px 12px rgba(99,102,241,.3)' : 'none',
                                        }}>
                                            {STATUS_ICONS[s]}
                                        </div>
                                        <div style={{
                                            fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase',
                                            color: getStepIndex(complaint.status) >= i ? '#818cf8' : '#4b5563',
                                            letterSpacing: '0.3px',
                                        }}>
                                            {STATUS_LABELS[s]}
                                        </div>
                                    </div>
                                    {i < STATUS_STEPS.length - 1 && (
                                        <div style={{
                                            flex: 1, height: '2px', margin: '0 8px',
                                            marginBottom: '20px',
                                            background: getStepIndex(complaint.status) > i
                                                ? 'linear-gradient(90deg, #6366f1, #8b5cf6)'
                                                : 'rgba(71,85,105,.2)',
                                            borderRadius: '1px',
                                        }} />
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Info Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px', marginBottom: '24px' }}>
                        <InfoItem label="Student" value={complaint.studentName} icon="👤" />
                        <InfoItem label="Enrollment" value={complaint.enrollmentNumber} icon="🎓" />
                        <InfoItem label="Hostel" value={complaint.hostel} icon="🏠" />
                        <InfoItem label="Room" value={complaint.roomNumber} icon="🚪" />
                        <InfoItem label="Category" value={complaint.category} icon="📂" />
                        <InfoItem label="Issue" value={complaint.issueType} icon="📝" />
                        <InfoItem label="Submitted" value={formatDate(complaint.createdAt)} icon="📅" />
                        <InfoItem label="Assigned To" value={complaint.assignedTechnician?.name || 'Not assigned'} icon="👷" />
                        {complaint.resolvedAt && <InfoItem label="Resolved At" value={formatDate(complaint.resolvedAt)} icon="✅" />}
                    </div>

                    {/* SLA Indicator */}
                    <div style={{
                        padding: '16px 22px', borderRadius: '12px', marginBottom: '22px',
                        background: complaint.escalationLevel === 'RED' ? 'rgba(239,68,68,.06)' :
                            complaint.escalationLevel === 'YELLOW' ? 'rgba(245,158,11,.06)' : 'rgba(16,185,129,.06)',
                        border: `1px solid ${complaint.escalationColor}25`,
                        display: 'flex', alignItems: 'center', gap: '12px',
                    }}>
                        <EscalationDot level={complaint.escalationLevel} />
                        <div>
                            <span style={{ fontWeight: 700, color: complaint.escalationColor }}>
                                SLA: {complaint.escalationLevel}
                            </span>
                            <span style={{ color: '#64748b', marginLeft: '12px', fontSize: '0.85rem' }}>
                                {complaint.escalationLevel === 'GREEN' && '— Within SLA timeline'}
                                {complaint.escalationLevel === 'YELLOW' && '— Approaching SLA deadline'}
                                {complaint.escalationLevel === 'RED' && '— SLA breached! Escalated.'}
                            </span>
                        </div>
                    </div>

                    {/* Confirm Button */}
                    {complaint.status === 'RESOLVED_BY_TECHNICIAN' && !complaint.confirmedByStudent && (
                        <div style={{
                            textAlign: 'center', padding: '24px',
                            background: 'rgba(16,185,129,.04)', borderRadius: '14px',
                            border: '1px solid rgba(16,185,129,.15)',
                        }}>
                            <p style={{ marginBottom: '18px', color: '#64748b' }}>
                                The technician has resolved your complaint. Please confirm if the issue is fixed.
                            </p>
                            <button className="btn-primary" onClick={handleConfirm} disabled={confirming}
                                style={{ background: 'linear-gradient(135deg, #10b981, #059669)', boxShadow: '0 4px 20px rgba(16,185,129,.3)' }}>
                                {confirming ? 'Confirming...' : '✅ Confirm Resolution'}
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

function InfoItem({ label, value, icon }) {
    return (
        <div style={{
            padding: '14px 16px', borderRadius: '12px',
            background: 'rgba(10,14,26,.4)', border: '1px solid rgba(99,102,241,.06)',
        }}>
            <div style={{ fontSize: '0.73rem', color: '#4b5563', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <span style={{ fontSize: '0.8rem' }}>{icon}</span> {label}
            </div>
            <div style={{ fontSize: '0.95rem', fontWeight: 600, marginTop: '6px' }}>{value}</div>
        </div>
    );
}
