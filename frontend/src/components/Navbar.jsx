import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';

export default function Navbar() {
    const navigate = useNavigate();
    const location = useLocation();
    const [user, setUser] = useState(null);
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        const stored = localStorage.getItem('user');
        if (stored) setUser(JSON.parse(stored));
        else setUser(null);
    }, [location]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    return (
        <nav style={{
            position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
            background: 'rgba(6, 14, 32, 0.92)',
            backdropFilter: 'blur(24px)',
            borderBottom: '1px solid rgba(59, 191, 250, 0.06)',
            height: '72px',
        }}>
            <div style={{
                maxWidth: '1400px', margin: '0 auto', padding: '0 24px',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                height: '100%',
            }}>
                {/* Logo */}
                <Link to="/" style={{
                    textDecoration: 'none', display: 'flex',
                    alignItems: 'center', gap: '14px',
                }}>
                    <div style={{
                        width: '40px', height: '40px', borderRadius: '12px',
                        background: 'linear-gradient(135deg, var(--primary), var(--primary-container))',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '18px',
                        boxShadow: '0 4px 16px var(--glow)',
                    }}>🎓</div>
                    <div>
                        <div style={{
                            fontSize: '1.05rem', fontWeight: 800,
                            color: 'var(--on-surface)', lineHeight: 1.2,
                            letterSpacing: '-0.3px',
                            fontFamily: "'Manrope', sans-serif",
                        }}>
                            Campus<span style={{ color: 'var(--primary)' }}>Griev</span>
                        </div>
                        <div style={{
                            fontSize: '0.62rem', color: 'var(--on-surface-dim)',
                            fontWeight: 600, textTransform: 'uppercase',
                            letterSpacing: '1.5px',
                        }}>
                            Grievance System
                        </div>
                    </div>
                </Link>

                {/* Mobile toggle */}
                <button
                    onClick={() => setMobileOpen(!mobileOpen)}
                    style={{
                        display: 'none', background: 'none', border: 'none',
                        color: 'var(--on-surface)', fontSize: '1.4rem', cursor: 'pointer',
                    }}
                    className="mobile-nav-toggle"
                >
                    {mobileOpen ? '✕' : '☰'}
                </button>

                {/* Desktop Nav */}
                <div style={{
                    display: 'flex', alignItems: 'center', gap: '4px',
                }}>
                    <NavLink to="/" active={isActive('/')}>📝 Submit</NavLink>
                    <NavLink to="/track" active={isActive('/track')}>🔍 Track</NavLink>
                    {user?.role === 'TECHNICIAN' && (
                        <NavLink to="/technician" active={isActive('/technician')}>⚙️ Dashboard</NavLink>
                    )}
                    {user?.role === 'ADMIN' && (
                        <NavLink to="/admin" active={isActive('/admin')}>📊 Dashboard</NavLink>
                    )}

                    {user ? (
                        <div style={{
                            display: 'flex', alignItems: 'center',
                            gap: '10px', marginLeft: '16px',
                        }}>
                            <div style={{
                                padding: '6px 14px', borderRadius: '20px',
                                background: 'rgba(59,191,250,0.06)',
                                fontSize: '0.8rem', fontWeight: 700,
                                color: 'var(--primary)',
                                display: 'flex', alignItems: 'center', gap: '6px',
                            }}>
                                <span style={{
                                    width: '7px', height: '7px', borderRadius: '50%',
                                    background: 'var(--secondary)',
                                    boxShadow: '0 0 6px rgba(105,246,184,.5)',
                                    display: 'inline-block',
                                }} />
                                {user.name}
                            </div>
                            <button
                                onClick={handleLogout}
                                className="btn-danger"
                                style={{ padding: '7px 16px', fontSize: '0.82rem' }}
                            >
                                Logout
                            </button>
                        </div>
                    ) : (
                        <Link to="/login" style={{ textDecoration: 'none', marginLeft: '16px' }}>
                            <button className="btn-primary" style={{
                                padding: '9px 22px', fontSize: '0.85rem',
                            }}>
                                Staff Login
                            </button>
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
}

function NavLink({ to, active, children }) {
    return (
        <Link to={to} style={{
            textDecoration: 'none',
            padding: '8px 16px',
            borderRadius: 'var(--radius)',
            fontSize: '0.86rem',
            fontWeight: 600,
            transition: 'all .25s',
            background: active ? 'rgba(59,191,250,0.08)' : 'transparent',
            color: active ? 'var(--primary)' : 'var(--on-surface-muted)',
        }}>
            {children}
        </Link>
    );
}
