import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { getComplaintsByPhone } from '../api.js';
import { StatusBadge, EscalationDot } from '../components/StatusBadge.jsx';
import DaysPendingBadge from '../components/DaysPendingBadge.jsx';
import HostelBadge from '../components/HostelBadge.jsx';
import EmptyState from '../components/EmptyState.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

export default function TrackComplaint() {
    const [searchParams] = useSearchParams();
    const [activeTab, setActiveTab] = useState('id');

    // Track by ID
    const [trackingId, setTrackingId] = useState(searchParams.get('id') || '');
    const [complaint, setComplaint] = useState(null);
    const [loadingId, setLoadingId] = useState(false);
    const [confirming, setConfirming] = useState(false);
    const [errorId, setErrorId] = useState('');
    const [message, setMessage] = useState('');

    // Track by Phone
    const [phoneNumber, setPhoneNumber] = useState('');
    const [phoneComplaints, setPhoneComplaints] = useState(null);
    const [loadingPhone, setLoadingPhone] = useState(false);
    const [errorPhone, setErrorPhone] = useState('');

    useEffect(() => {
        if (searchParams.get('id')) handleTrack();
    }, []);

    const handleTrack = async (e) => {
        if (e) e.preventDefault();
        if (!trackingId.trim()) return;
        setLoadingId(true); setErrorId(''); setComplaint(null);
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
        setConfirming(true); setMessage('');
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

    const handlePhoneTrack = async (e) => {
        if (e) e.preventDefault();
        if (!phoneNumber.trim()) return;
        setLoadingPhone(true); setErrorPhone(''); setPhoneComplaints(null);
        try {
            const res = await getComplaintsByPhone(phoneNumber.trim());
            setPhoneComplaints(res.data);
        } catch (err) {
            setErrorPhone(err.response?.data?.error || 'Failed to fetch complaints.');
        } finally {
            setLoadingPhone(false);
        }
    };

    const formatDate = (d) => new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

    const STATUS_STEPS  = ['PENDING', 'IN_PROGRESS', 'RESOLVED_BY_TECHNICIAN', 'CONFIRMED_BY_STUDENT'];
    const STATUS_LABELS = { PENDING: 'Submitted', IN_PROGRESS: 'In Progress', RESOLVED_BY_TECHNICIAN: 'Resolved', CONFIRMED_BY_STUDENT: 'Confirmed' };
    const STATUS_ICONS  = { PENDING: '📋', IN_PROGRESS: '🔨', RESOLVED_BY_TECHNICIAN: '✅', CONFIRMED_BY_STUDENT: '🎉' };
    const getStepIndex  = (status) => { const i = STATUS_STEPS.indexOf(status); return i >= 0 ? i : 0; };

    const tabStyle = (active) => ({
        flex: 1, padding: '12px 24px', borderRadius: 'var(--radius)',
        fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer',
        border: 'none', transition: 'all 0.2s',
        fontFamily: "'Inter', sans-serif",
        background: active ? 'linear-gradient(135deg, var(--primary), var(--primary-container))' : 'var(--surface-high)',
        color: active ? '#fff' : 'var(--on-surface-dim)',
        boxShadow: active ? '0 4px 16px var(--glow)' : 'none',
    });

    return (
        <div className="track-page" style={{ maxWidth: '760px', margin: '0 auto', padding: '40px 24px' }}>
            {/* Hero */}
            <div className="animate-fadeInUp" style={{ marginBottom: '36px' }}>
                <h1 className="font-display track-hero-title" style={{
                    fontSize: '2.4rem', fontWeight: 800, marginBottom: '12px',
                    lineHeight: 1.15, letterSpacing: '-0.02em',
                }}>
                    Track Your <span className="text-gradient">Resolution</span>
                </h1>
                <p style={{
                    color: 'var(--on-surface-muted)', fontSize: '0.95rem',
                    maxWidth: '480px',
                }}>
                    Enter your tracking ID or phone number to view the status of your reported issues.
                </p>
            </div>

            {/* Tabs */}
            <div className="animate-fadeInUp track-tabs" style={{
                display: 'flex', gap: '8px', marginBottom: '28px',
                padding: '5px', background: 'var(--surface-variant)',
                borderRadius: 'var(--radius-lg)',
            }}>
                <button className="track-tab-btn" style={tabStyle(activeTab === 'id')} onClick={() => setActiveTab('id')}>
                    🔖 Track by ID
                </button>
                <button className="track-tab-btn" style={tabStyle(activeTab === 'phone')} onClick={() => setActiveTab('phone')}>
                    📱 Track by Phone
                </button>
            </div>

            {/* ══════ TAB: Track by ID ══════ */}
            {activeTab === 'id' && (
                <div>
                    <form onSubmit={handleTrack} className="animate-fadeInUp track-search-form" style={{
                        display: 'flex', gap: '12px', marginBottom: '28px',
                    }}>
                        <input
                            className="input-field"
                            placeholder="Enter Tracking ID (e.g. TRK-ABC123)"
                            value={trackingId}
                            onChange={(e) => setTrackingId(e.target.value.toUpperCase())}
                            style={{ flex: 1, fontSize: '1rem', letterSpacing: '1.5px', fontWeight: 600 }}
                        />
                        <button type="submit" className="btn-primary" disabled={loadingId} style={{ whiteSpace: 'nowrap' }}>
                            {loadingId ? 'Searching...' : 'Search'}
                        </button>
                    </form>

                    {errorId && (
                        <div className="animate-fadeInUp" style={{
                            padding: '16px 20px', borderRadius: 'var(--radius)', marginBottom: '20px',
                            background: 'rgba(255,92,92,0.06)', color: 'var(--danger)',
                            textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                        }}>
                            <span style={{ fontSize: '1.2rem' }}>😕</span> {errorId}
                        </div>
                    )}

                    {message && (
                        <div className="animate-fadeInUp" style={{
                            padding: '16px 20px', borderRadius: 'var(--radius)', marginBottom: '20px',
                            background: 'rgba(105,246,184,0.06)',
                            color: 'var(--secondary)', textAlign: 'center', fontWeight: 600,
                        }}>{message}</div>
                    )}

                    {complaint && (
                        <ComplaintDetail
                            complaint={complaint}
                            onConfirm={handleConfirm}
                            confirming={confirming}
                            formatDate={formatDate}
                            STATUS_STEPS={STATUS_STEPS}
                            STATUS_LABELS={STATUS_LABELS}
                            STATUS_ICONS={STATUS_ICONS}
                            getStepIndex={getStepIndex}
                        />
                    )}
                </div>
            )}

            {/* ══════ TAB: Track by Phone ══════ */}
            {activeTab === 'phone' && (
                <div>
                    <form onSubmit={handlePhoneTrack} className="animate-fadeInUp track-search-form" style={{
                        display: 'flex', gap: '12px', marginBottom: '28px',
                    }}>
                        <input
                            className="input-field"
                            placeholder="+91 98765 43210"
                            type="tel" maxLength={15}
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            style={{ flex: 1, fontSize: '1rem' }}
                        />
                        <button type="submit" className="btn-primary" disabled={loadingPhone} style={{ whiteSpace: 'nowrap' }}>
                            {loadingPhone ? 'Searching...' : 'Search'}
                        </button>
                    </form>

                    {errorPhone && (
                        <div className="animate-fadeInUp" style={{
                            padding: '16px 20px', borderRadius: 'var(--radius)', marginBottom: '20px',
                            background: 'rgba(255,92,92,0.06)', color: 'var(--danger)',
                            textAlign: 'center',
                        }}>
                            😕 {errorPhone}
                        </div>
                    )}

                    {loadingPhone && <LoadingSpinner message="Searching complaints..." />}

                    {phoneComplaints !== null && (
                        <div className="animate-fadeInUp">
                            {phoneComplaints.length === 0 ? (
                                <EmptyState
                                    icon="📭"
                                    title="No complaints found"
                                    message="Try the phone number you used when submitting your complaint."
                                />
                            ) : (
                                <div>
                                    <div className="phone-results-header" style={{
                                        display: 'flex', justifyContent: 'space-between',
                                        alignItems: 'center', marginBottom: '16px',
                                    }}>
                                        <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                                            Active Complaints
                                        </div>
                                        {/* SLA legend */}
                                        <div className="sla-legend" style={{
                                            display: 'flex', gap: '12px',
                                            fontSize: '0.68rem', fontWeight: 700,
                                            color: 'var(--on-surface-dim)',
                                            textTransform: 'uppercase', letterSpacing: '0.5px',
                                        }}>
                                            <span>🟢 0-1 DAYS</span>
                                            <span>🟡 2 DAYS</span>
                                            <span>🔴 3+ DAYS</span>
                                        </div>
                                    </div>
                                    <div style={{
                                        fontSize: '0.84rem', color: 'var(--on-surface-muted)',
                                        marginBottom: '16px',
                                    }}>
                                        Found <strong style={{ color: 'var(--primary)' }}>{phoneComplaints.length}</strong> record(s) associated with this number
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                        {phoneComplaints.map((c) => (
                                            <PhoneComplaintCard
                                                key={c.id}
                                                complaint={c}
                                                formatDate={formatDate}
                                                onTrackById={() => {
                                                    setTrackingId(c.trackingId);
                                                    setActiveTab('id');
                                                    setTimeout(() => handleTrack(), 100);
                                                }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

/* ── Full complaint detail ─────────────────────────────────────────── */
function ComplaintDetail({ complaint, onConfirm, confirming, formatDate, STATUS_STEPS, STATUS_LABELS, STATUS_ICONS, getStepIndex }) {
    return (
        <div className="glass-card-static animate-fadeInUp complaint-detail-card" style={{
            padding: '32px',
            borderLeft: complaint.isUrgent ? '3px solid var(--danger)' : 'none',
        }}>
            {/* Header */}
            <div className="complaint-header" style={{
                display: 'flex', justifyContent: 'space-between',
                alignItems: 'center', marginBottom: '24px',
                flexWrap: 'wrap', gap: '14px',
            }}>
                <div>
                    <div style={{
                        fontSize: '0.68rem', color: 'var(--on-surface-dim)',
                        fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px',
                    }}>Tracking ID</div>
                    <div style={{
                        fontSize: '1.5rem', fontWeight: 900,
                        letterSpacing: '3px', color: 'var(--primary)',
                        fontFamily: 'monospace',
                    }}>{complaint.trackingId}</div>
                </div>
                <div className="complaint-header-badges" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <DaysPendingBadge createdAt={complaint.createdAt} />
                    <EscalationDot level={complaint.escalationLevel} />
                    <StatusBadge status={complaint.status} isUrgent={complaint.isUrgent} />
                </div>
            </div>

            {/* Progress Steps */}
            {complaint.status !== 'ESCALATED' && (
                <div className="complaint-progress" style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    marginBottom: '24px', padding: '18px', borderRadius: 'var(--radius)',
                    background: 'var(--surface-variant)',
                }}>
                    {STATUS_STEPS.map((s, i) => (
                        <div key={s} style={{
                            display: 'flex', alignItems: 'center',
                            flex: i < STATUS_STEPS.length - 1 ? 1 : 'none',
                        }}>
                            <div style={{
                                display: 'flex', flexDirection: 'column',
                                alignItems: 'center', gap: '4px', minWidth: '56px',
                            }}>
                                <div style={{
                                    width: '30px', height: '30px', borderRadius: '50%',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '13px',
                                    background: getStepIndex(complaint.status) >= i
                                        ? 'linear-gradient(135deg, var(--primary), var(--primary-container))' : 'var(--surface-high)',
                                    border: getStepIndex(complaint.status) >= i ? 'none' : '2px solid var(--on-surface-dim)',
                                    boxShadow: getStepIndex(complaint.status) >= i ? '0 4px 12px var(--glow)' : 'none',
                                }}>
                                    {STATUS_ICONS[s]}
                                </div>
                                <div style={{
                                    fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase',
                                    color: getStepIndex(complaint.status) >= i ? 'var(--primary)' : 'var(--on-surface-dim)',
                                    letterSpacing: '0.3px',
                                }}>
                                    {STATUS_LABELS[s]}
                                </div>
                            </div>
                            {i < STATUS_STEPS.length - 1 && (
                                <div style={{
                                    flex: 1, height: '2px', margin: '0 6px', marginBottom: '18px',
                                    background: getStepIndex(complaint.status) > i
                                        ? 'linear-gradient(90deg, var(--primary), var(--secondary))' : 'var(--on-surface-dim)',
                                    opacity: getStepIndex(complaint.status) > i ? 1 : 0.2,
                                    borderRadius: '1px',
                                }} />
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Info Grid */}
            <div className="complaint-info-grid" style={{
                display: 'grid', gridTemplateColumns: '1fr 1fr',
                gap: '14px', marginBottom: '20px',
            }}>
                <InfoItem label="Student" value={complaint.studentName} icon="👤" />
                <InfoItem label="Enrollment" value={complaint.enrollmentNumber} icon="🎓" />
                <InfoItem label="Hostel" value={complaint.hostel} icon="🏠" />
                <InfoItem label="Room" value={complaint.roomNumber} icon="🚪" />
                <InfoItem label="Category" value={complaint.category} icon="📂" />
                <InfoItem label="Issue" value={complaint.issueType} icon="📝" />
                <InfoItem label="Submitted" value={formatDate(complaint.createdAt)} icon="📅" />
                <InfoItem label="Assigned To" value={complaint.assignedTechnician?.name || 'Not assigned'} icon="👷" />
                {complaint.resolvedAt && <InfoItem label="Resolved At" value={formatDate(complaint.resolvedAt)} icon="✅" />}
                {complaint.phoneNumber && (
                    <div style={{
                        padding: '12px 14px', borderRadius: '12px',
                        background: 'var(--surface-variant)',
                    }}>
                        <div style={{
                            fontSize: '0.68rem', color: 'var(--on-surface-dim)',
                            fontWeight: 700, textTransform: 'uppercase',
                            letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: '5px',
                        }}>
                            📞 Phone
                        </div>
                        <div style={{
                            marginTop: '5px', display: 'flex', alignItems: 'center', gap: '8px',
                        }}>
                            <span style={{ fontSize: '0.92rem', fontWeight: 600 }}>{complaint.phoneNumber}</span>
                            <a
                                href={`tel:${complaint.phoneNumber}`}
                                className="btn-primary"
                                style={{
                                    padding: '4px 12px', fontSize: '0.72rem',
                                    textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px',
                                }}
                            >
                                📞 Call
                            </a>
                        </div>
                    </div>
                )}
            </div>

            {/* SLA Banner */}
            <div className="sla-banner" style={{
                padding: '14px 18px', borderRadius: '12px', marginBottom: '18px',
                background: complaint.escalationLevel === 'RED' ? 'rgba(255,92,92,0.05)' :
                    complaint.escalationLevel === 'YELLOW' ? 'rgba(255,181,71,0.05)' : 'rgba(105,246,184,0.05)',
                display: 'flex', alignItems: 'center', gap: '12px',
            }}>
                <EscalationDot level={complaint.escalationLevel} />
                <div>
                    <span style={{ fontWeight: 700, color: complaint.escalationColor }}>
                        SLA: {complaint.escalationLevel}
                    </span>
                    <span style={{ color: 'var(--on-surface-dim)', marginLeft: '12px', fontSize: '0.84rem' }}>
                        {complaint.escalationLevel === 'GREEN'  && '— Within SLA timeline'}
                        {complaint.escalationLevel === 'YELLOW' && '— Approaching SLA deadline'}
                        {complaint.escalationLevel === 'RED'    && '— SLA breached! Escalated.'}
                    </span>
                </div>
            </div>

            {/* Confirm Resolution */}
            {complaint.status === 'RESOLVED_BY_TECHNICIAN' && !complaint.confirmedByStudent && (
                <div style={{
                    textAlign: 'center', padding: '22px',
                    background: 'rgba(105,246,184,0.03)',
                    borderRadius: 'var(--radius)',
                }}>
                    <p style={{ marginBottom: '16px', color: 'var(--on-surface-muted)', fontSize: '0.9rem' }}>
                        The technician has resolved your complaint. Please confirm if the issue is fixed.
                    </p>
                    <button className="btn-success" onClick={onConfirm} disabled={confirming}
                        style={{ padding: '10px 28px', fontSize: '0.9rem' }}>
                        {confirming ? 'Confirming...' : '✅ Confirm Resolution'}
                    </button>
                </div>
            )}
        </div>
    );
}

/* ── Phone complaint card ──────────────────────────────────────────── */
function PhoneComplaintCard({ complaint, formatDate, onTrackById }) {
    return (
        <div className="glass-card" style={{
            padding: '20px 24px',
            borderLeft: complaint.isUrgent ? '3px solid var(--danger)' : undefined,
        }}>
            <div style={{
                display: 'flex', justifyContent: 'space-between',
                alignItems: 'flex-start', marginBottom: '14px',
                flexWrap: 'wrap', gap: '10px',
            }}>
                <div>
                    <div style={{
                        display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px',
                    }}>
                        <StatusBadge status={complaint.status} />
                        <span style={{
                            fontSize: '0.78rem', color: 'var(--on-surface-dim)',
                            fontFamily: 'monospace',
                        }}>
                            ID: {complaint.trackingId}
                        </span>
                    </div>
                    <div style={{
                        fontSize: '1.05rem', fontWeight: 700,
                        color: 'var(--on-surface)',
                    }}>
                        {complaint.issueType}
                    </div>
                </div>
                <DaysPendingBadge createdAt={complaint.createdAt} />
            </div>

            <div style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                flexWrap: 'wrap', marginBottom: '14px',
            }}>
                <HostelBadge hostel={complaint.hostel} roomNumber={complaint.roomNumber} />
                <span style={{ fontSize: '0.78rem', color: 'var(--on-surface-muted)' }}>
                    {complaint.assignedTechnician?.name
                        ? `👷 ${complaint.assignedTechnician.name}`
                        : ''}
                </span>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
                <button className="btn-secondary" onClick={onTrackById}
                    style={{ flex: 1, fontSize: '0.84rem', padding: '10px' }}>
                    View Full Details →
                </button>
                {complaint.phoneNumber && (
                    <a href={`tel:${complaint.phoneNumber}`}
                        className="btn-primary"
                        style={{
                            padding: '10px 16px', fontSize: '0.84rem',
                            textDecoration: 'none',
                        }}>
                        📞 Call
                    </a>
                )}
            </div>
        </div>
    );
}

function InfoItem({ label, value, icon }) {
    return (
        <div style={{
            padding: '12px 14px', borderRadius: '12px',
            background: 'var(--surface-variant)',
        }}>
            <div style={{
                fontSize: '0.68rem', color: 'var(--on-surface-dim)',
                fontWeight: 700, textTransform: 'uppercase',
                letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: '5px',
            }}>
                <span style={{ fontSize: '0.75rem' }}>{icon}</span> {label}
            </div>
            <div style={{
                fontSize: '0.92rem', fontWeight: 600, marginTop: '5px',
                color: 'var(--on-surface)',
            }}>{value}</div>
        </div>
    );
}
