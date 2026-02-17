import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';

export default function Navbar() {
    const navigate = useNavigate();
    const location = useLocation();
    const [user, setUser] = useState(null);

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
            background: 'linear-gradient(180deg, rgba(10,14,26,.98), rgba(10,14,26,.92))',
            borderBottom: '1px solid rgba(99,102,241,.08)',
            backdropFilter: 'blur(24px)',
        }}>
            <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '72px' }}>
                {/* Logo */}
                <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{
                        width: '42px', height: '42px', borderRadius: '13px',
                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '20px', boxShadow: '0 4px 20px rgba(99,102,241,.35)',
                        transition: 'transform 0.3s, box-shadow 0.3s',
                    }}>🏠</div>
                    <div>
                        <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#f1f5f9', lineHeight: 1.2, letterSpacing: '-0.3px' }}>HostelTrack</div>
                        <div style={{ fontSize: '0.68rem', color: '#4b5563', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Complaint System</div>
                    </div>
                </Link>

                {/* Desktop Nav */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <NavLink to="/" active={isActive('/')}>📝 Submit</NavLink>
                    <NavLink to="/track" active={isActive('/track')}>🔍 Track</NavLink>
                    {user?.role === 'TECHNICIAN' && <NavLink to="/technician" active={isActive('/technician')}>⚙️ Dashboard</NavLink>}
                    {user?.role === 'ADMIN' && <NavLink to="/admin" active={isActive('/admin')}>📊 Dashboard</NavLink>}

                    {user ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginLeft: '20px' }}>
                            <div style={{
                                padding: '7px 16px', borderRadius: '20px',
                                background: 'rgba(99,102,241,.1)', border: '1px solid rgba(99,102,241,.2)',
                                fontSize: '0.82rem', fontWeight: 700, color: '#818cf8',
                                display: 'flex', alignItems: 'center', gap: '6px',
                            }}>
                                <span style={{
                                    width: '8px', height: '8px', borderRadius: '50%',
                                    background: '#10b981', boxShadow: '0 0 8px rgba(16,185,129,.5)',
                                    display: 'inline-block',
                                }} />
                                {user.name}
                            </div>
                            <button onClick={handleLogout} style={{
                                background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.2)',
                                color: '#f87171', padding: '8px 18px', borderRadius: '12px',
                                fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer',
                                transition: 'all .3s',
                            }}
                                onMouseEnter={(e) => { e.target.style.background = 'rgba(239,68,68,.15)'; e.target.style.transform = 'translateY(-1px)'; }}
                                onMouseLeave={(e) => { e.target.style.background = 'rgba(239,68,68,.08)'; e.target.style.transform = 'none'; }}
                            >Logout</button>
                        </div>
                    ) : (
                        <Link to="/login" style={{ textDecoration: 'none', marginLeft: '20px' }}>
                            <button className="btn-primary" style={{ padding: '10px 24px', fontSize: '0.85rem' }}>Staff Login</button>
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
            textDecoration: 'none', padding: '9px 18px', borderRadius: '12px',
            fontSize: '0.88rem', fontWeight: 600, transition: 'all .3s',
            background: active ? 'rgba(99,102,241,.12)' : 'transparent',
            color: active ? '#818cf8' : '#64748b',
            border: active ? '1px solid rgba(99,102,241,.2)' : '1px solid transparent',
        }}>
            {children}
        </Link>
    );
}
