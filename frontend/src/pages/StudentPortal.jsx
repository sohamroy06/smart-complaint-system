import { useState } from 'react';
import api, { getStudentByEnrollment } from '../api.js';

const ISSUES_BY_CATEGORY = {
    ELECTRICITY: ['Fan not working', 'Tubelight not working', 'Switchboard issue', 'Power outage', 'Other'],
    PLUMBING: ['No water in pipeline', 'Cooler not clean', 'Leakage', 'Blocked drain', 'Other'],
    GENERAL: ['Cleaning issue', 'Furniture broken', 'Pest control', 'WiFi issue', 'Other'],
};

const CATEGORY_META = {
    ELECTRICITY: { icon: '⚡', label: 'Electricity', desc: 'Power failures, outlet malfunctions, or lighting issues.' },
    PLUMBING:    { icon: '💧', label: 'Plumbing',    desc: 'Leakages, drainage blocks, or water supply problems.' },
    GENERAL:     { icon: '🏗️', label: 'General',     desc: 'Furniture repair, cleaning, pest control, WiFi.' },
};

export default function StudentPortal() {
    const [step, setStep] = useState(1);
    const [category, setCategory] = useState('');
    const [issueType, setIssueType] = useState('');
    const [customIssue, setCustomIssue] = useState('');

    const [enrollmentNumber, setEnrollmentNumber] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [verifiedStudent, setVerifiedStudent] = useState(null);
    const [verifying, setVerifying] = useState(false);
    const [verifyError, setVerifyError] = useState('');

    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');

    const handleVerifyEnrollment = async () => {
        if (!enrollmentNumber.trim()) return;
        setVerifying(true);
        setVerifyError('');
        setVerifiedStudent(null);
        try {
            const res = await getStudentByEnrollment(enrollmentNumber.trim());
            setVerifiedStudent(res.data);
        } catch (err) {
            setVerifyError(err.response?.data?.error || 'Enrollment number not found.');
        } finally {
            setVerifying(false);
        }
    };

    const handleIssueSelect = (issue) => {
        setIssueType(issue);
        if (issue !== 'Other') {
            setCustomIssue('');
            setTimeout(() => setStep(3), 200);
        }
    };

    const handleOtherSubmit = () => {
        if (customIssue.trim()) {
            setIssueType(customIssue.trim());
            setStep(3);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!verifiedStudent) { setError('Please verify your enrollment number first.'); return; }
        if (!phoneNumber.trim()) { setError('Phone number is required.'); return; }
        setLoading(true);
        setError('');
        try {
            const finalIssue = issueType === 'Other' ? customIssue.trim() : issueType;
            const res = await api.post('/complaints', {
                enrollmentNumber: verifiedStudent.enrollmentNumber,
                phoneNumber: phoneNumber.trim(),
                category,
                issueType: finalIssue,
            });
            setResult(res.data);
            setStep(4);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to submit complaint.');
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setStep(1); setCategory(''); setIssueType(''); setCustomIssue('');
        setEnrollmentNumber(''); setPhoneNumber('');
        setVerifiedStudent(null); setVerifyError('');
        setResult(null); setError('');
    };

    return (
        <div className="student-portal-page" style={{ maxWidth: '820px', margin: '0 auto', padding: '40px 24px' }}>
            {/* Hero Header */}
            <div className="animate-fadeInUp" style={{ marginBottom: '48px' }}>
                <div style={{
                    fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase',
                    letterSpacing: '2px', color: 'var(--primary)', marginBottom: '12px',
                }}>
                    CAMPUS GRIEVANCE MANAGEMENT SYSTEM
                </div>
                <h1 className="font-display portal-hero-title" style={{
                    fontSize: '2.5rem', fontWeight: 800, marginBottom: '14px',
                    lineHeight: 1.15, letterSpacing: '-0.02em',
                }}>
                    Resolution <span className="text-gradient">Portal</span>
                </h1>
                <p style={{
                    color: 'var(--on-surface-muted)', fontSize: '1rem',
                    maxWidth: '480px', lineHeight: 1.6,
                }}>
                    Log your campus maintenance concerns. Our system ensures priority resolution for all residents.
                </p>
            </div>

            {/* Step Indicator */}
            <div className="step-indicator">
                <div className={`step-dot ${step >= 1 ? (step > 1 ? 'completed' : 'active') : ''}`}>
                    {step > 1 ? '✓' : '1'}
                </div>
                <div className={`step-line ${step > 1 ? 'completed' : ''}`} />
                <div className={`step-dot ${step >= 2 ? (step > 2 ? 'completed' : 'active') : ''}`}>
                    {step > 2 ? '✓' : '2'}
                </div>
                <div className={`step-line ${step > 2 ? 'completed' : ''}`} />
                <div className={`step-dot ${step >= 3 ? (step > 3 ? 'completed' : 'active') : ''}`}>
                    {step > 3 ? '✓' : '3'}
                </div>
            </div>

            {/* Step labels */}
            <div className="step-labels" style={{
                display: 'flex', justifyContent: 'space-between',
                maxWidth: '400px', margin: '-28px auto 36px',
                fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase',
                letterSpacing: '1px', color: 'var(--on-surface-dim)',
            }}>
                <span style={{ color: step === 1 ? 'var(--primary)' : undefined }}>Category</span>
                <span style={{ color: step === 2 ? 'var(--primary)' : undefined }}>Issues</span>
                <span style={{ color: step === 3 ? 'var(--primary)' : undefined }}>Verify</span>
            </div>

            {/* ── Step 1: Category ── */}
            {step === 1 && (
                <div className="animate-fadeInUp">
                    <div className="category-grid" style={{
                        display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
                        gap: '18px',
                    }}>
                        {Object.keys(ISSUES_BY_CATEGORY).map((cat) => {
                            const meta = CATEGORY_META[cat];
                            return (
                                <div
                                    key={cat}
                                    className={`category-card category-${cat.toLowerCase()} ${category === cat ? 'selected' : ''}`}
                                    onClick={() => { setCategory(cat); setTimeout(() => setStep(2), 300); }}
                                >
                                    <div style={{
                                        width: '48px', height: '48px', borderRadius: '14px',
                                        background: 'var(--surface-high)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontSize: '1.6rem', marginBottom: '16px',
                                    }}>
                                        {meta.icon}
                                    </div>
                                    <div style={{
                                        fontSize: '1.05rem', fontWeight: 700,
                                        marginBottom: '8px', color: 'var(--on-surface)',
                                    }}>
                                        {meta.label}
                                    </div>
                                    <div style={{
                                        fontSize: '0.8rem', color: 'var(--on-surface-muted)',
                                        lineHeight: 1.5, marginBottom: '16px',
                                    }}>
                                        {meta.desc}
                                    </div>
                                    <div style={{
                                        fontSize: '0.75rem', fontWeight: 700,
                                        textTransform: 'uppercase', letterSpacing: '1px',
                                        color: 'var(--primary)',
                                        display: 'flex', alignItems: 'center', gap: '6px',
                                    }}>
                                        SELECT CATEGORY <span>→</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* ── Step 2: Issue Type ── */}
            {step === 2 && (
                <div className="animate-fadeInUp">
                    <h2 className="font-display" style={{
                        fontSize: '1.3rem', fontWeight: 700, marginBottom: '6px',
                    }}>
                        Dynamic Issue Selection
                    </h2>
                    <p style={{
                        color: 'var(--on-surface-muted)', fontSize: '0.88rem',
                        marginBottom: '24px',
                    }}>
                        {CATEGORY_META[category]?.label} — pick the specific problem
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {ISSUES_BY_CATEGORY[category].map((issue) => (
                            <div
                                key={issue}
                                className="glass-card"
                                onClick={() => handleIssueSelect(issue)}
                                style={{
                                    padding: '16px 22px', cursor: 'pointer',
                                    display: 'flex', alignItems: 'center',
                                    justifyContent: 'space-between',
                                    borderLeft: issueType === issue ? '3px solid var(--primary)' : '3px solid transparent',
                                }}
                            >
                                <span style={{
                                    fontWeight: 500, display: 'flex',
                                    alignItems: 'center', gap: '10px',
                                    color: 'var(--on-surface)',
                                }}>
                                    {issue === 'Other' && <span>✏️</span>}
                                    {issue}
                                </span>
                                <span style={{ color: 'var(--on-surface-dim)' }}>→</span>
                            </div>
                        ))}
                    </div>

                    {issueType === 'Other' && (
                        <div className="animate-fadeInUp" style={{
                            marginTop: '16px', padding: '22px',
                            borderRadius: 'var(--radius-lg)',
                            background: 'var(--surface-high)',
                        }}>
                            <label style={{
                                display: 'block', fontSize: '0.8rem', fontWeight: 700,
                                marginBottom: '10px', color: 'var(--primary)',
                                textTransform: 'uppercase', letterSpacing: '1px',
                            }}>
                                Additional Context
                            </label>
                            <textarea
                                className="textarea-field"
                                placeholder="Describe the issue in detail..."
                                value={customIssue}
                                onChange={(e) => setCustomIssue(e.target.value)}
                                rows={4}
                                style={{ marginBottom: '12px' }}
                            />
                            <button className="btn-primary" onClick={handleOtherSubmit}
                                disabled={!customIssue.trim()} style={{ width: '100%' }}>
                                Continue with this issue →
                            </button>
                        </div>
                    )}

                    <button className="btn-secondary" onClick={() => {
                        setStep(1); setCategory(''); setIssueType(''); setCustomIssue('');
                    }} style={{ marginTop: '16px' }}>
                        ← Back
                    </button>
                </div>
            )}

            {/* ── Step 3: Details Form ── */}
            {step === 3 && (
                <div className="animate-fadeInUp">
                    <div className="glass-card-static" style={{ padding: '32px' }}>
                        <div style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                            marginBottom: '24px', flexWrap: 'wrap', gap: '10px',
                        }}>
                            <h2 className="font-display" style={{
                                fontSize: '1.2rem', fontWeight: 700,
                            }}>
                                Identity Verification
                            </h2>
                            <span style={{
                                fontSize: '0.78rem', fontWeight: 600,
                                color: 'var(--on-surface-muted)',
                            }}>
                                Step 3 of 3 · Secure Session
                            </span>
                        </div>

                        <div style={{
                            padding: '8px 14px', borderRadius: '10px',
                            display: 'inline-flex', alignItems: 'center', gap: '8px',
                            background: 'rgba(59,191,250,0.06)',
                            color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 600,
                            marginBottom: '24px',
                        }}>
                            📂 {CATEGORY_META[category]?.label} → {issueType}
                        </div>

                        {error && (
                            <div style={{
                                padding: '12px 16px', borderRadius: 'var(--radius)',
                                marginBottom: '18px',
                                background: 'rgba(255,92,92,0.06)',
                                color: 'var(--danger)', fontSize: '0.88rem',
                            }}>{error}</div>
                        )}

                        <form onSubmit={handleSubmit} style={{
                            display: 'flex', flexDirection: 'column', gap: '20px',
                        }}>
                            {/* Enrollment */}
                            <div>
                                <label style={{
                                    display: 'block', fontSize: '0.72rem', fontWeight: 700,
                                    marginBottom: '8px', color: 'var(--on-surface-dim)',
                                    textTransform: 'uppercase', letterSpacing: '1px',
                                }}>
                                    Enrollment Number
                                </label>
                                <div className="enrollment-row" style={{ display: 'flex', gap: '10px' }}>
                                    <input
                                        className="input-field"
                                        placeholder="e.g. ENR001"
                                        value={enrollmentNumber}
                                        onChange={(e) => {
                                            setEnrollmentNumber(e.target.value);
                                            setVerifiedStudent(null); setVerifyError('');
                                        }}
                                        style={{ flex: 1 }}
                                        required
                                    />
                                    <button type="button" className="btn-primary"
                                        onClick={handleVerifyEnrollment}
                                        disabled={verifying || !enrollmentNumber.trim()}
                                        style={{ whiteSpace: 'nowrap', padding: '0 20px' }}>
                                        {verifying ? '...' : '✓ Verify'}
                                    </button>
                                </div>

                                {verifyError && (
                                    <div style={{
                                        marginTop: '10px', padding: '10px 14px',
                                        borderRadius: '10px',
                                        background: 'rgba(255,92,92,0.06)',
                                        color: 'var(--danger)', fontSize: '0.84rem',
                                    }}>❌ {verifyError}</div>
                                )}

                                {verifiedStudent && (
                                    <div className="animate-fadeInUp" style={{ marginTop: '14px' }}>
                                        <div style={{
                                            padding: '14px 18px', borderRadius: '12px',
                                            background: 'rgba(105,246,184,0.06)',
                                            color: 'var(--secondary)', fontSize: '0.88rem',
                                            display: 'flex', alignItems: 'center', gap: '10px',
                                        }}>
                                            <span style={{ fontSize: '1.1rem' }}>✅</span>
                                            <div>
                                                <div style={{ fontWeight: 700, marginBottom: '3px' }}>
                                                    {verifiedStudent.name}
                                                </div>
                                                <div style={{ opacity: 0.8, fontSize: '0.84rem' }}>
                                                    {verifiedStudent.hostel} · Room {verifiedStudent.roomNumber}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Phone */}
                            <div>
                                <label style={{
                                    display: 'block', fontSize: '0.72rem', fontWeight: 700,
                                    marginBottom: '8px', color: 'var(--on-surface-dim)',
                                    textTransform: 'uppercase', letterSpacing: '1px',
                                }}>
                                    Phone Number
                                </label>
                                <input
                                    className="input-field"
                                    placeholder="+91 98XXX XXXXX"
                                    type="tel" maxLength={15}
                                    value={phoneNumber}
                                    onChange={(e) => setPhoneNumber(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="portal-action-row" style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                                <button type="button" className="btn-secondary" onClick={() => setStep(2)}>
                                    ← Back
                                </button>
                                <button type="submit" className="btn-primary"
                                    disabled={loading || !verifiedStudent}
                                    style={{ flex: 1 }}>
                                    {loading ? 'Submitting...' : 'INITIATE RESOLUTION 🚀'}
                                </button>
                            </div>

                            {!verifiedStudent && (
                                <p style={{
                                    fontSize: '0.78rem', color: 'var(--on-surface-dim)',
                                    textAlign: 'center', margin: 0,
                                }}>
                                    Verify your enrollment number to enable submission.
                                </p>
                            )}
                        </form>
                    </div>
                </div>
            )}

            {/* ── Step 4: Success ── */}
            {step === 4 && result && (
                <div className="animate-fadeInUp" style={{ textAlign: 'center' }}>
                    <div className="glass-card-static" style={{ padding: '52px 36px' }}>
                        <div className="animate-float" style={{ fontSize: '3.5rem', marginBottom: '18px' }}>✅</div>
                        <h2 className="font-display" style={{
                            fontSize: '1.6rem', fontWeight: 800, marginBottom: '10px',
                        }}>
                            Complaint Submitted!
                        </h2>
                        <p style={{ color: 'var(--on-surface-muted)', marginBottom: '28px' }}>
                            Your grievance has been registered and assigned for resolution.
                        </p>

                        <div style={{
                            padding: '24px', borderRadius: 'var(--radius-lg)',
                            marginBottom: '28px',
                            background: 'var(--surface-high)',
                        }}>
                            <div style={{
                                fontSize: '0.72rem', color: 'var(--on-surface-dim)',
                                marginBottom: '8px', textTransform: 'uppercase',
                                letterSpacing: '1px', fontWeight: 700,
                            }}>
                                Your Tracking ID
                            </div>
                            <div className="text-gradient font-display" style={{
                                fontSize: '2.2rem', fontWeight: 900, letterSpacing: '4px',
                            }}>
                                {result.trackingId}
                            </div>
                            <div style={{
                                fontSize: '0.78rem', color: 'var(--on-surface-dim)',
                                marginTop: '8px',
                            }}>
                                Save this ID to track your complaint status
                            </div>
                        </div>

                        <div style={{
                            padding: '12px 16px', borderRadius: '12px', marginBottom: '24px',
                            background: 'rgba(105,246,184,0.04)',
                            color: 'var(--secondary)', fontSize: '0.84rem',
                        }}>
                            📱 Track all complaints with phone: <strong>{phoneNumber}</strong>
                        </div>

                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                            <button className="btn-secondary" onClick={resetForm}>Submit Another</button>
                            <button className="btn-primary"
                                onClick={() => window.location.href = `/track?id=${result.trackingId}`}>
                                Track Complaint →
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* SLA commitment footer */}
            {step <= 3 && (
                <div className="animate-fadeInUp" style={{
                    marginTop: '36px', textAlign: 'center',
                    fontSize: '0.78rem', color: 'var(--on-surface-dim)',
                }}>
                    By submitting, you trigger a priority ticket in the Campus Management System. SLA: 4-6 Hours.
                </div>
            )}
        </div>
    );
}
