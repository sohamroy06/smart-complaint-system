import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { getComplaintsByPhone } from '../api.js';
import { StatusBadge, EscalationDot } from '../components/StatusBadge.jsx';

export default function TrackComplaint() {
    const [searchParams] = useSearchParams();

    // ── Tab state ────────────────────────────────────────────────────────────
    const [activeTab, setActiveTab] = useState('id'); // 'id' | 'phone'

    // ── Track by ID ──────────────────────────────────────────────────────────
    const [trackingId, setTrackingId] = useState(searchParams.get('id') || '');
    const [complaint, setComplaint] = useState(null);
    const [loadingId, setLoadingId] = useState(false);
    const [confirming, setConfirming] = useState(false);
    const [errorId, setErrorId] = useState('');
    const [message, setMessage] = useState('');

    // ── Track by Phone ───────────────────────────────────────────────────────
    const [phoneNumber, setPhoneNumber] = useState('');
    const [phoneComplaints, setPhoneComplaints] = useState(null);
    const [loadingPhone, setLoadingPhone] = useState(false);
    const [errorPhone, setErrorPhone] = useState('');

    // Auto-track on load if ID is in URL
    useEffect(() => {
        if (searchParams.get('id')) handleTrack();
    }, []);

    // ── Handlers — Track by ID ───────────────────────────────────────────────
    const handleTrack = async (e) => {
        if (e) e.preventDefault();
        if (!trackingId.trim()) return;
        setLoadingId(true);
        setErrorId('');
        setComplaint(null);
        try {
            const res = await api.get(`/complaints/track/${trackingId.trim()}`);
            setComplaint(res.data);
        } catch (err) {
            setErrorId(err.response?.data?.error || 'Complaint not found.');
        } finally {
            setLoadingId(false);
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

    // ── Handlers — Track by Phone ────────────────────────────────────────────
    const handlePhoneTrack = async (e) => {
        if (e) e.preventDefault();
        if (!phoneNumber.trim()) return;
        setLoadingPhone(true);
        setErrorPhone('');
        setPhoneComplaints(null);
        try {
            const res = await getComplaintsByPhone(phoneNumber.trim());
            setPhoneComplaints(res.data);
        } catch (err) {
            setErrorPhone(err.response?.data?.error || 'Failed to fetch complaints.');
        } finally {
            setLoadingPhone(false);
        }
    };

    // ── Helpers ──────────────────────────────────────────────────────────────
    const formatDate = (d) => new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

    const STATUS_STEPS  = ['PENDING', 'IN_PROGRESS', 'RESOLVED_BY_TECHNICIAN', 'CONFIRMED_BY_STUDENT'];
    const STATUS_LABELS = { PENDING: 'Submitted', IN_PROGRESS: 'In Progress', RESOLVED_BY_TECHNICIAN: 'Resolved', CONFIRMED_BY_STUDENT: 'Confirmed' };
    const STATUS_ICONS  = { PENDING: '📋', IN_PROGRESS: '🔨', RESOLVED_BY_TECHNICIAN: '✅', CONFIRMED_BY_STUDENT: '🎉' };
    const getStepIndex  = (status) => { const i = STATUS_STEPS.indexOf(status); return i >= 0 ? i : 0; };

    // ── Tab button style ─────────────────────────────────────────────────────
    const tabStyle = (active) => ({
        flex: 1, padding: '12px 24px', borderRadius: '12px', fontWeight: 700,
        fontSize: '0.92rem', cursor: 'pointer', border: 'none', transition: 'all 0.2s',
        background: active ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'rgba(15,20,40,.6)',
        color: active ? '#fff' : '#64748b',
        boxShadow: active ? '0 4px 20px rgba(99,102,241,.3)' : 'none',
    });

    return (
        <div style={{ maxWidth: '720px', margin: '0 auto', padding: '40px 24px' }}>
            {/* Header */}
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
                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                }}>
                    Track Your Complaint
                </h1>
                <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
                    Track by Tracking ID or search all complaints by phone number
                </p>
            </div>

            {/* ── Tabs ── */}
            <div className="animate-fadeInUp" style={{ display: 'flex', gap: '10px', marginBottom: '28px', padding: '6px', background: 'rgba(10,14,26,.5)', borderRadius: '16px', border: '1px solid rgba(99,102,241,.1)' }}>
                <button style={tabStyle(activeTab === 'id')} onClick={() => setActiveTab('id')}>
                    🔖 Track by ID
                </button>
                <button style={tabStyle(activeTab === 'phone')} onClick={() => setActiveTab('phone')}>
                    📱 Track by Phone
                </button>
            </div>

            {/* ══════════════════════ TAB: Track by ID ══════════════════════ */}
            {activeTab === 'id' && (
                <div>
                    <form onSubmit={handleTrack} style={{ display: 'flex', gap: '12px', marginBottom: '32px' }} className="animate-fadeInUp">
                        <input
                            className="input-field"
                            placeholder="Enter Tracking ID (e.g. TRK-ABC123)"
                            value={trackingId}
                            onChange={(e) => setTrackingId(e.target.value.toUpperCase())}
                            style={{ flex: 1, fontSize: '1.05rem', letterSpacing: '1.5px', fontWeight: 600 }}
                        />
                        <button type="submit" className="btn-primary" disabled={loadingId} style={{ whiteSpace: 'nowrap' }}>
                            {loadingId ? 'Searching...' : '🔍 Track'}
                        </button>
                    </form>

                    {errorId && (
                        <div className="animate-fadeInUp" style={{
                            padding: '18px 22px', borderRadius: '14px', marginBottom: '20px',
                            background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.2)',
                            color: '#f87171', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                        }}>
                            <span style={{ fontSize: '1.2rem' }}>😕</span> {errorId}
                        </div>
                    )}

                    {message && (
                        <div className="animate-fadeInUp" style={{
                            padding: '18px 22px', borderRadius: '14px', marginBottom: '20px',
                            background: 'rgba(16,185,129,.08)', border: '1px solid rgba(16,185,129,.2)',
                            color: '#34d399', textAlign: 'center', fontWeight: 600,
                        }}>{message}</div>
                    )}

                    {complaint && <ComplaintDetail complaint={complaint} onConfirm={handleConfirm} confirming={confirming} formatDate={formatDate} STATUS_STEPS={STATUS_STEPS} STATUS_LABELS={STATUS_LABELS} STATUS_ICONS={STATUS_ICONS} getStepIndex={getStepIndex} />}
                </div>
            )}

            {/* ══════════════════════ TAB: Track by Phone ══════════════════════ */}
            {activeTab === 'phone' && (
                <div>
                    <form onSubmit={handlePhoneTrack} style={{ display: 'flex', gap: '12px', marginBottom: '32px' }} className="animate-fadeInUp">
                        <input
                            className="input-field"
                            placeholder="Enter your phone number (e.g. 9876543210)"
                            type="tel"
                            maxLength={15}
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            style={{ flex: 1, fontSize: '1.05rem' }}
                        />
                        <button type="submit" className="btn-primary" disabled={loadingPhone} style={{ whiteSpace: 'nowrap' }}>
                            {loadingPhone ? 'Searching...' : '📱 Search'}
                        </button>
                    </form>

                    {errorPhone && (
                        <div className="animate-fadeInUp" style={{
                            padding: '18px 22px', borderRadius: '14px', marginBottom: '20px',
                            background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.2)',
                            color: '#f87171', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                        }}>
                            <span style={{ fontSize: '1.2rem' }}>😕</span> {errorPhone}
                        </div>
                    )}

                    {phoneComplaints !== null && (
                        <div className="animate-fadeInUp">
                            {phoneComplaints.length === 0 ? (
                                <div style={{
                                    textAlign: 'center', padding: '48px 24px', borderRadius: '16px',
                                    background: 'rgba(10,14,26,.4)', border: '1px solid rgba(99,102,241,.08)',
                                    color: '#64748b',
                                }}>
                                    <div style={{ fontSize: '3rem', marginBottom: '16px' }}>📭</div>
                                    <div style={{ fontWeight: 600 }}>No complaints found for this phone number.</div>
                                    <div style={{ fontSize: '0.85rem', marginTop: '8px' }}>Try the phone number you entered when submitting your complaint.</div>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    <div style={{ fontSize: '0.88rem', color: '#64748b', marginBottom: '4px' }}>
                                        Found <strong style={{ color: '#818cf8' }}>{phoneComplaints.length}</strong> complaint(s) for this number
                                    </div>
                                    {phoneComplaints.map((c) => (
                                        <PhoneComplaintCard
                                            key={c.id}
                                            complaint={c}
                                            formatDate={formatDate}
                                            onTrackById={() => { setTrackingId(c.trackingId); setActiveTab('id'); setTimeout(() => handleTrack(), 100); }}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

// ── Full complaint detail card (used in "Track by ID" tab) ───────────────────
function ComplaintDetail({ complaint, onConfirm, confirming, formatDate, STATUS_STEPS, STATUS_LABELS, STATUS_ICONS, getStepIndex }) {
    return (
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
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', minWidth: '60px' }}>
                                <div style={{
                                    width: '32px', height: '32px', borderRadius: '50%',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px',
                                    background: getStepIndex(complaint.status) >= i ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'rgba(30,41,59,.8)',
                                    border: getStepIndex(complaint.status) >= i ? 'none' : '2px solid rgba(71,85,105,.3)',
                                    boxShadow: getStepIndex(complaint.status) >= i ? '0 4px 12px rgba(99,102,241,.3)' : 'none',
                                }}>
                                    {STATUS_ICONS[s]}
                                </div>
                                <div style={{
                                    fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase',
                                    color: getStepIndex(complaint.status) >= i ? '#818cf8' : '#4b5563', letterSpacing: '0.3px',
                                }}>
                                    {STATUS_LABELS[s]}
                                </div>
                            </div>
                            {i < STATUS_STEPS.length - 1 && (
                                <div style={{
                                    flex: 1, height: '2px', margin: '0 8px', marginBottom: '20px',
                                    background: getStepIndex(complaint.status) > i ? 'linear-gradient(90deg, #6366f1, #8b5cf6)' : 'rgba(71,85,105,.2)',
                                    borderRadius: '1px',
                                }} />
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Info Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px', marginBottom: '24px' }}>
                <InfoItem label="Student"    value={complaint.studentName}                   icon="👤" />
                <InfoItem label="Enrollment" value={complaint.enrollmentNumber}              icon="🎓" />
                <InfoItem label="Hostel"     value={complaint.hostel}                        icon="🏠" />
                <InfoItem label="Room"       value={complaint.roomNumber}                    icon="🚪" />
                <InfoItem label="Category"   value={complaint.category}                      icon="📂" />
                <InfoItem label="Issue"      value={complaint.issueType}                     icon="📝" />
                <InfoItem label="Submitted"  value={formatDate(complaint.createdAt)}         icon="📅" />
                <InfoItem label="Assigned To" value={complaint.assignedTechnician?.name || 'Not assigned'} icon="👷" />
                {complaint.resolvedAt && <InfoItem label="Resolved At" value={formatDate(complaint.resolvedAt)} icon="✅" />}
            </div>

            {/* SLA Banner */}
            <div style={{
                padding: '16px 22px', borderRadius: '12px', marginBottom: '22px',
                background: complaint.escalationLevel === 'RED' ? 'rgba(239,68,68,.06)' :
                    complaint.escalationLevel === 'YELLOW' ? 'rgba(245,158,11,.06)' : 'rgba(16,185,129,.06)',
                border: `1px solid ${complaint.escalationColor}25`,
                display: 'flex', alignItems: 'center', gap: '12px',
            }}>
                <EscalationDot level={complaint.escalationLevel} />
                <div>
                    <span style={{ fontWeight: 700, color: complaint.escalationColor }}>SLA: {complaint.escalationLevel}</span>
                    <span style={{ color: '#64748b', marginLeft: '12px', fontSize: '0.85rem' }}>
                        {complaint.escalationLevel === 'GREEN'  && '— Within SLA timeline'}
                        {complaint.escalationLevel === 'YELLOW' && '— Approaching SLA deadline'}
                        {complaint.escalationLevel === 'RED'    && '— SLA breached! Escalated.'}
                    </span>
                </div>
            </div>

            {/* Confirm Resolution */}
            {complaint.status === 'RESOLVED_BY_TECHNICIAN' && !complaint.confirmedByStudent && (
                <div style={{
                    textAlign: 'center', padding: '24px', background: 'rgba(16,185,129,.04)',
                    borderRadius: '14px', border: '1px solid rgba(16,185,129,.15)',
                }}>
                    <p style={{ marginBottom: '18px', color: '#64748b' }}>
                        The technician has resolved your complaint. Please confirm if the issue is fixed.
                    </p>
                    <button className="btn-primary" onClick={onConfirm} disabled={confirming}
                        style={{ background: 'linear-gradient(135deg, #10b981, #059669)', boxShadow: '0 4px 20px rgba(16,185,129,.3)' }}>
                        {confirming ? 'Confirming...' : '✅ Confirm Resolution'}
                    </button>
                </div>
            )}
        </div>
    );
}

// ── Compact complaint card for phone-search results ──────────────────────────
function PhoneComplaintCard({ complaint, formatDate, onTrackById }) {
    const SLA_COLORS = { GREEN: '#10B981', YELLOW: '#F59E0B', RED: '#EF4444' };
    const slaColor = SLA_COLORS[complaint.escalationLevel] || '#6B7280';

    return (
        <div className="glass-card" style={{ padding: '22px 26px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 900, letterSpacing: '2px', color: '#818cf8', marginBottom: '4px' }}>
                        {complaint.trackingId}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: '#64748b' }}>{formatDate(complaint.createdAt)}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: slaColor, boxShadow: `0 0 8px ${slaColor}60` }} title={`SLA: ${complaint.escalationLevel}`} />
                    <StatusBadge status={complaint.status} />
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '16px' }}>
                <MiniInfoItem label="Category" value={complaint.category} />
                <MiniInfoItem label="Issue" value={complaint.issueType} />
                <MiniInfoItem label="Hostel" value={`${complaint.hostel} · ${complaint.roomNumber}`} />
            </div>

            <button
                className="btn-secondary"
                onClick={onTrackById}
                style={{ width: '100%', fontSize: '0.85rem', padding: '10px' }}
            >
                View Full Details →
            </button>
        </div>
    );
}

function MiniInfoItem({ label, value }) {
    return (
        <div>
            <div style={{ fontSize: '0.68rem', color: '#4b5563', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '3px' }}>{label}</div>
            <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{value}</div>
        </div>
    );
}

function InfoItem({ label, value, icon }) {
    return (
        <div style={{ padding: '14px 16px', borderRadius: '12px', background: 'rgba(10,14,26,.4)', border: '1px solid rgba(99,102,241,.06)' }}>
            <div style={{ fontSize: '0.73rem', color: '#4b5563', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <span style={{ fontSize: '0.8rem' }}>{icon}</span> {label}
            </div>
            <div style={{ fontSize: '0.95rem', fontWeight: 600, marginTop: '6px' }}>{value}</div>
        </div>
    );
}
