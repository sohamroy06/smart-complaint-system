import { useState } from 'react';
import api, { getStudentByEnrollment } from '../api.js';

const ISSUES_BY_CATEGORY = {
    ELECTRICITY: ['Fan not working', 'Tubelight not working', 'Switchboard issue', 'Power outage', 'Other'],
    PLUMBING: ['No water in pipeline', 'Cooler not clean', 'Leakage', 'Blocked drain', 'Other'],
    GENERAL: ['Cleaning issue', 'Furniture broken', 'Pest control', 'WiFi issue', 'Other'],
};

const CATEGORY_ICONS  = { ELECTRICITY: '⚡', PLUMBING: '🔧', GENERAL: '🏗️' };
const CATEGORY_LABELS = { ELECTRICITY: 'Electricity', PLUMBING: 'Plumbing', GENERAL: 'General' };

export default function StudentPortal() {
    const [step, setStep] = useState(1);
    const [category, setCategory] = useState('');
    const [issueType, setIssueType] = useState('');
    const [customIssue, setCustomIssue] = useState('');

    // Enrollment verification state
    const [enrollmentNumber, setEnrollmentNumber] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [verifiedStudent, setVerifiedStudent] = useState(null); // auto-filled from API
    const [verifying, setVerifying] = useState(false);
    const [verifyError, setVerifyError] = useState('');

    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');

    // ── Enrollment verification ──────────────────────────────────────────────
    const handleVerifyEnrollment = async () => {
        if (!enrollmentNumber.trim()) return;
        setVerifying(true);
        setVerifyError('');
        setVerifiedStudent(null);
        try {
            const res = await getStudentByEnrollment(enrollmentNumber.trim());
            setVerifiedStudent(res.data); // { enrollmentNumber, name, hostel, roomNumber }
        } catch (err) {
            setVerifyError(err.response?.data?.error || 'Enrollment number not found.');
        } finally {
            setVerifying(false);
        }
    };

    // ── Issue selection handlers ─────────────────────────────────────────────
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

    // ── Form submission ──────────────────────────────────────────────────────
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!verifiedStudent) {
            setError('Please verify your enrollment number first.');
            return;
        }
        if (!phoneNumber.trim()) {
            setError('Phone number is required.');
            return;
        }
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

    // ── Reset ────────────────────────────────────────────────────────────────
    const resetForm = () => {
        setStep(1);
        setCategory('');
        setIssueType('');
        setCustomIssue('');
        setEnrollmentNumber('');
        setPhoneNumber('');
        setVerifiedStudent(null);
        setVerifyError('');
        setResult(null);
        setError('');
    };

    // ── Common styles ────────────────────────────────────────────────────────
    const labelStyle = { display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '8px', color: '#94a3b8' };
    const infoBoxStyle = {
        padding: '16px 20px', borderRadius: '12px', marginBottom: '8px',
        background: 'rgba(16,185,129,.06)', border: '1px solid rgba(16,185,129,.25)',
        color: '#34d399', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '10px',
    };

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 24px' }}>
            {/* Header */}
            <div className="animate-fadeInUp" style={{ textAlign: 'center', marginBottom: '48px' }}>
                <div className="animate-float" style={{
                    width: '80px', height: '80px', borderRadius: '24px', margin: '0 auto 24px',
                    background: 'linear-gradient(135deg, #6366f1, #8b5cf6, #a78bfa)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '36px', boxShadow: '0 12px 40px rgba(99,102,241,.35)',
                }}>📝</div>
                <h1 style={{
                    fontSize: '2.4rem', fontWeight: 900, marginBottom: '12px',
                    background: 'linear-gradient(135deg, #818cf8, #6366f1, #8b5cf6)',
                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                }}>
                    Submit a Complaint
                </h1>
                <p style={{ color: '#94a3b8', fontSize: '1.05rem', maxWidth: '400px', margin: '0 auto' }}>
                    Report hostel maintenance issues quickly and easily
                </p>
            </div>

            {/* Step Indicator */}
            <div className="step-indicator">
                <div className={`step-dot ${step >= 1 ? (step > 1 ? 'completed' : 'active') : ''}`} />
                <div className={`step-line ${step > 1 ? 'completed' : ''}`} />
                <div className={`step-dot ${step >= 2 ? (step > 2 ? 'completed' : 'active') : ''}`} />
                <div className={`step-line ${step > 2 ? 'completed' : ''}`} />
                <div className={`step-dot ${step >= 3 ? (step > 3 ? 'completed' : 'active') : ''}`} />
            </div>

            {/* ── Step 1: Category ── */}
            {step === 1 && (
                <div className="animate-fadeInUp">
                    <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '8px', textAlign: 'center' }}>Choose Category</h2>
                    <p style={{ color: '#64748b', fontSize: '0.9rem', textAlign: 'center', marginBottom: '28px' }}>Select the type of issue you're facing</p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '18px' }}>
                        {Object.keys(ISSUES_BY_CATEGORY).map((cat) => (
                            <div
                                key={cat}
                                className={`category-card category-${cat.toLowerCase()} ${category === cat ? 'selected' : ''}`}
                                onClick={() => { setCategory(cat); setTimeout(() => setStep(2), 300); }}
                            >
                                <div style={{ fontSize: '2.8rem', marginBottom: '14px' }}>{CATEGORY_ICONS[cat]}</div>
                                <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>{CATEGORY_LABELS[cat]}</div>
                                <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '6px' }}>
                                    {ISSUES_BY_CATEGORY[cat].length} options
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* ── Step 2: Issue Type ── */}
            {step === 2 && (
                <div className="animate-fadeInUp">
                    <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '8px', textAlign: 'center' }}>
                        Select Issue — {CATEGORY_LABELS[category]}
                    </h2>
                    <p style={{ color: '#64748b', fontSize: '0.9rem', textAlign: 'center', marginBottom: '28px' }}>
                        Pick the specific problem or describe your own
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {ISSUES_BY_CATEGORY[category].map((issue) => (
                            <div
                                key={issue}
                                className="glass-card"
                                onClick={() => handleIssueSelect(issue)}
                                style={{
                                    padding: '18px 24px', cursor: 'pointer', display: 'flex',
                                    alignItems: 'center', justifyContent: 'space-between',
                                    border: issueType === issue ? '1px solid rgba(99,102,241,.5)' : undefined,
                                    background: issue === 'Other'
                                        ? 'linear-gradient(135deg, rgba(139,92,246,.08), rgba(99,102,241,.04))'
                                        : undefined,
                                }}
                            >
                                <span style={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    {issue === 'Other' && <span style={{ fontSize: '1.1rem' }}>✏️</span>}
                                    {issue}
                                </span>
                                <span style={{ color: '#64748b', fontSize: '1.2rem' }}>→</span>
                            </div>
                        ))}
                    </div>

                    {issueType === 'Other' && (
                        <div className="animate-fadeInUp" style={{
                            marginTop: '20px', padding: '24px', borderRadius: '16px',
                            background: 'linear-gradient(135deg, rgba(139,92,246,.06), rgba(99,102,241,.03))',
                            border: '1px solid rgba(139,92,246,.2)',
                        }}>
                            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '10px', color: '#a78bfa' }}>
                                ✏️ Describe your issue
                            </label>
                            <textarea
                                className="textarea-field"
                                placeholder="Please describe your complaint in detail..."
                                value={customIssue}
                                onChange={(e) => setCustomIssue(e.target.value)}
                                rows={4}
                                style={{ marginBottom: '14px' }}
                            />
                            <button className="btn-primary" onClick={handleOtherSubmit} disabled={!customIssue.trim()} style={{ width: '100%' }}>
                                Continue with this issue →
                            </button>
                        </div>
                    )}

                    <button className="btn-secondary" onClick={() => { setStep(1); setCategory(''); setIssueType(''); setCustomIssue(''); }} style={{ marginTop: '20px' }}>
                        ← Back
                    </button>
                </div>
            )}

            {/* ── Step 3: Details Form (with enrollment verification) ── */}
            {step === 3 && (
                <div className="animate-fadeInUp">
                    <div className="glass-card" style={{ padding: '36px' }}>
                        <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '8px' }}>Enter Details</h2>
                        <div style={{
                            color: '#818cf8', marginBottom: '28px', fontSize: '0.88rem',
                            padding: '8px 14px', borderRadius: '10px', display: 'inline-block',
                            background: 'rgba(99,102,241,.08)', border: '1px solid rgba(99,102,241,.15)',
                        }}>
                            {CATEGORY_LABELS[category]} → {issueType}
                        </div>

                        {error && (
                            <div style={{
                                padding: '12px 16px', borderRadius: '12px', marginBottom: '20px',
                                background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.25)',
                                color: '#f87171', fontSize: '0.9rem',
                            }}>{error}</div>
                        )}

                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                            {/* ── Enrollment verification block ── */}
                            <div>
                                <label style={labelStyle}>Enrollment Number *</label>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <input
                                        className="input-field"
                                        placeholder="e.g. ENR001"
                                        value={enrollmentNumber}
                                        onChange={(e) => {
                                            setEnrollmentNumber(e.target.value);
                                            setVerifiedStudent(null);
                                            setVerifyError('');
                                        }}
                                        style={{ flex: 1 }}
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="btn-primary"
                                        onClick={handleVerifyEnrollment}
                                        disabled={verifying || !enrollmentNumber.trim()}
                                        style={{ whiteSpace: 'nowrap', padding: '0 20px' }}
                                    >
                                        {verifying ? '…' : '✓ Verify'}
                                    </button>
                                </div>

                                {/* Verification error */}
                                {verifyError && (
                                    <div style={{
                                        marginTop: '10px', padding: '10px 14px', borderRadius: '10px',
                                        background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.25)',
                                        color: '#f87171', fontSize: '0.85rem',
                                    }}>❌ {verifyError}</div>
                                )}

                                {/* Auto-filled preview */}
                                {verifiedStudent && (
                                    <div className="animate-fadeInUp" style={{ marginTop: '14px' }}>
                                        <div style={infoBoxStyle}>
                                            <span style={{ fontSize: '1.2rem' }}>✅</span>
                                            <div>
                                                <div style={{ fontWeight: 700, marginBottom: '4px' }}>{verifiedStudent.name}</div>
                                                <div style={{ opacity: 0.8 }}>{verifiedStudent.hostel} · Room {verifiedStudent.roomNumber}</div>
                                            </div>
                                        </div>
                                        <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '6px' }}>
                                            ✔ Name, hostel and room will be auto-filled from your student record.
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* ── Phone number ── */}
                            <div>
                                <label style={labelStyle}>Phone Number * <span style={{ color: '#64748b', fontWeight: 400 }}>(for SMS updates & phone tracking)</span></label>
                                <input
                                    className="input-field"
                                    placeholder="e.g. 9876543210"
                                    type="tel"
                                    maxLength={15}
                                    value={phoneNumber}
                                    onChange={(e) => setPhoneNumber(e.target.value)}
                                    required
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                                <button type="button" className="btn-secondary" onClick={() => setStep(2)}>← Back</button>
                                <button
                                    type="submit"
                                    className="btn-primary"
                                    disabled={loading || !verifiedStudent}
                                    style={{ flex: 1 }}
                                    title={!verifiedStudent ? 'Please verify your enrollment number first' : ''}
                                >
                                    {loading ? 'Submitting...' : '🚀 Submit Complaint'}
                                </button>
                            </div>

                            {!verifiedStudent && (
                                <p style={{ fontSize: '0.8rem', color: '#64748b', textAlign: 'center', margin: 0 }}>
                                    Verify your enrollment number above to enable submission.
                                </p>
                            )}
                        </form>
                    </div>
                </div>
            )}

            {/* ── Step 4: Success ── */}
            {step === 4 && result && (
                <div className="animate-fadeInUp" style={{ textAlign: 'center' }}>
                    <div className="glass-card" style={{ padding: '52px 40px' }}>
                        <div className="animate-float" style={{ fontSize: '4rem', marginBottom: '20px' }}>✅</div>
                        <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '12px' }}>Complaint Submitted!</h2>
                        <p style={{ color: '#94a3b8', marginBottom: '32px' }}>Your complaint has been registered successfully.</p>

                        <div style={{
                            padding: '24px', borderRadius: '16px', marginBottom: '32px',
                            background: 'linear-gradient(135deg, rgba(99,102,241,.08), rgba(139,92,246,.04))',
                            border: '1px solid rgba(99,102,241,.2)',
                        }}>
                            <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '10px' }}>Your Tracking ID</div>
                            <div style={{
                                fontSize: '2.2rem', fontWeight: 900, letterSpacing: '4px',
                                background: 'linear-gradient(135deg, #818cf8, #6366f1, #a78bfa)',
                                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                            }}>{result.trackingId}</div>
                            <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '10px' }}>
                                Save this ID to track your complaint status
                            </div>
                        </div>

                        <div style={{
                            padding: '14px 18px', borderRadius: '12px', marginBottom: '28px',
                            background: 'rgba(16,185,129,.06)', border: '1px solid rgba(16,185,129,.2)',
                            color: '#6ee7b7', fontSize: '0.85rem',
                        }}>
                            📱 You can also track all your complaints using your phone number: <strong>{phoneNumber}</strong>
                        </div>

                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                            <button className="btn-secondary" onClick={resetForm}>Submit Another</button>
                            <button className="btn-primary" onClick={() => window.location.href = `/track?id=${result.trackingId}`}>
                                Track Complaint →
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
