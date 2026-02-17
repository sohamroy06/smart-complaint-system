import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api.js';

const DEMO_CREDENTIALS = [
    { label: 'Admin', email: 'admin@hostel.com', password: 'password123', icon: '👑' },
    { label: 'Rajesh (Electricity)', email: 'rajesh@hostel.com', password: 'password123', icon: '⚡' },
    { label: 'Sunil (Plumbing)', email: 'sunil@hostel.com', password: 'password123', icon: '🔧' },
    { label: 'Amit (General)', email: 'amit@hostel.com', password: 'password123', icon: '🏗️' },
];

export default function Login() {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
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
            <div className="animate-fadeInUp" style={{ textAlign: 'center', marginBottom: '40px' }}>
                <div className="animate-float" style={{
                    width: '76px', height: '76px', borderRadius: '22px', margin: '0 auto 22px',
                    background: 'linear-gradient(135deg, #6366f1, #8b5cf6, #a78bfa)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '34px', boxShadow: '0 12px 40px rgba(99,102,241,.35)',
                }}>🔐</div>
                <h1 style={{ fontSize: '1.9rem', fontWeight: 900, marginBottom: '8px' }}>Staff Login</h1>
                <p style={{ color: '#64748b', fontSize: '0.95rem' }}>For Technicians and Administrators</p>
            </div>

            <div className="glass-card animate-fadeInUp" style={{ padding: '36px' }}>
                {error && (
                    <div style={{
                        padding: '12px 16px', borderRadius: '12px', marginBottom: '20px',
                        background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.25)',
                        color: '#f87171', fontSize: '0.9rem', textAlign: 'center',
                    }}>{error}</div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '8px', color: '#94a3b8' }}>
                            Email Address
                        </label>
                        <input className="input-field" type="email" placeholder="you@hostel.com" required
                            value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '8px', color: '#94a3b8' }}>
                            Password
                        </label>
                        <input className="input-field" type="password" placeholder="••••••••" required
                            value={password} onChange={(e) => setPassword(e.target.value)} />
                    </div>
                    <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', marginTop: '4px' }}>
                        {loading ? 'Signing in...' : '🚀 Sign In'}
                    </button>
                </form>

                {/* Demo Credentials — Quick Fill */}
                <div style={{
                    marginTop: '28px', padding: '20px', borderRadius: '14px',
                    background: 'rgba(99,102,241,.04)', border: '1px solid rgba(99,102,241,.12)',
                }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#818cf8', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span>⚡</span> Quick Login — Click to auto-fill
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {DEMO_CREDENTIALS.map((cred) => (
                            <button
                                key={cred.email}
                                className="demo-btn"
                                type="button"
                                onClick={() => fillCredentials(cred)}
                            >
                                <span>{cred.icon}</span>
                                <span style={{ flex: 1, textAlign: 'left' }}>{cred.label}</span>
                                <span style={{ fontSize: '0.72rem', color: '#4b5563' }}>{cred.email}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
