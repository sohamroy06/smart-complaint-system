export default function DashboardCard({ label, value, icon, variant = 'primary' }) {
    return (
        <div className={`stat-card stat-card-${variant}`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <div style={{
                        fontSize: '0.72rem', color: 'var(--on-surface-dim)',
                        fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px',
                    }}>
                        {label}
                    </div>
                    <div style={{
                        fontSize: '2rem', fontWeight: 900,
                        color: 'var(--on-surface)', marginTop: '8px',
                        fontFamily: "'Manrope', sans-serif",
                    }}>
                        {value}
                    </div>
                </div>
                <span style={{
                    fontSize: '1.6rem', opacity: 0.6,
                    padding: '8px',
                    borderRadius: '12px',
                    background: 'var(--surface-high)',
                }}>
                    {icon}
                </span>
            </div>
        </div>
    );
}
