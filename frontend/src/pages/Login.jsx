import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api.js';

const DEMO_CREDENTIALS = [
    { label: 'Admin', email: 'admin@campus.com', password: 'password123', icon: '👑' },
    { label: 'Rajesh (Electricity)', email: 'rajesh@campus.com', password: 'password123', icon: '⚡' },
    { label: 'Sunil (Plumbing)', email: 'sunil@campus.com', password: 'password123', icon: '💧' },
    { label: 'Amit (General)', email: 'amit@campus.com', password: 'password123', icon: '🏗️' },
];

export default function Login() {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true); setError('');
        try {
            const res = await api.post('/auth/login', { email, password });
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user));
            if (res.data.user.role === 'ADMIN') navigate('/admin');
            else navigate('/technician');
        } catch (err) {
            setError(err.response?.data?.error || 'Login failed.');
        } finally {
            setLoading(false);
        }
    };

    const fillCredentials = (cred) => {
        setEmail(cred.email);
        setPassword(cred.password);
        setError('');
    };

    return (
        <div style={{ maxWidth: '440px', margin: '0 auto', padding: '60px 24px' }}>
            <div className="animate-fadeInUp" style={{ textAlign: 'center', marginBottom: '36px' }}>
                <div className="animate-float" style={{
                    width: '72px', height: '72px', borderRadius: '20px',
                    margin: '0 auto 20px',
                    background: 'linear-gradient(135deg, var(--primary), var(--primary-container))',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '32px',
                    boxShadow: '0 12px 36px var(--glow)',
                }}>🔐</div>
                <h1 className="font-display" style={{
                    fontSize: '1.8rem', fontWeight: 800, marginBottom: '8px',
                }}>Staff Login</h1>
                <p style={{
                    color: 'var(--on-surface-muted)', fontSize: '0.92rem',
                }}>
                    Campus Grievance Management System
                </p>
            </div>

            <div className="glass-card-static animate-fadeInUp" style={{ padding: '32px' }}>
                {error && (
                    <div style={{
                        padding: '12px 16px', borderRadius: 'var(--radius)',
                        marginBottom: '18px',
                        background: 'rgba(255,92,92,0.06)',
                        color: 'var(--danger)', fontSize: '0.88rem', textAlign: 'center',
                    }}>{error}</div>
                )}

                <form onSubmit={handleSubmit} style={{
                    display: 'flex', flexDirection: 'column', gap: '20px',
                }}>
                    <div>
                        <label style={{
                            display: 'block', fontSize: '0.72rem', fontWeight: 700,
                            marginBottom: '8px', color: 'var(--on-surface-dim)',
                            textTransform: 'uppercase', letterSpacing: '1px',
                        }}>Email Address</label>
                        <input className="input-field" type="email"
                            placeholder="you@campus.com" required
                            value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>
                    <div>
                        <label style={{
                            display: 'block', fontSize: '0.72rem', fontWeight: 700,
                            marginBottom: '8px', color: 'var(--on-surface-dim)',
                            textTransform: 'uppercase', letterSpacing: '1px',
                        }}>Password</label>
                        <input className="input-field" type="password"
                            placeholder="••••••••" required
                            value={password} onChange={(e) => setPassword(e.target.value)} />
                    </div>
                    <button type="submit" className="btn-primary" disabled={loading}
                        style={{ width: '100%', marginTop: '4px' }}>
                        {loading ? 'Signing in...' : '🚀 Sign In'}
                    </button>
                </form>

                {/* Demo Credentials */}
                <div style={{
                    marginTop: '24px', padding: '18px',
                    borderRadius: 'var(--radius)',
                    background: 'var(--surface-high)',
                }}>
                    <div style={{
                        fontSize: '0.72rem', fontWeight: 700,
                        color: 'var(--primary)', marginBottom: '12px',
                        display: 'flex', alignItems: 'center', gap: '6px',
                        textTransform: 'uppercase', letterSpacing: '1px',
                    }}>
                        ⚡ Quick Login — Click to auto-fill
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {DEMO_CREDENTIALS.map((cred) => (
                            <button key={cred.email} className="demo-btn" type="button"
                                onClick={() => fillCredentials(cred)}>
                                <span>{cred.icon}</span>
                                <span style={{ flex: 1, textAlign: 'left' }}>{cred.label}</span>
                                <span style={{
                                    fontSize: '0.7rem', color: 'var(--on-surface-dim)',
                                }}>{cred.email}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
