export default function EmptyState({ icon = '📭', title = 'Nothing here', message = '', action }) {
    return (
        <div style={{
            textAlign: 'center',
            padding: '60px 24px',
            borderRadius: 'var(--radius-lg)',
            background: 'var(--surface-container)',
        }}>
            <div style={{ fontSize: '3.5rem', marginBottom: '16px', opacity: 0.7 }}>{icon}</div>
            <div style={{
                fontSize: '1.1rem', fontWeight: 700,
                color: 'var(--on-surface)', marginBottom: '8px',
            }}>
                {title}
            </div>
            {message && (
                <div style={{
                    fontSize: '0.88rem',
                    color: 'var(--on-surface-muted)',
                    maxWidth: '360px',
                    margin: '0 auto',
                }}>
                    {message}
                </div>
            )}
            {action && <div style={{ marginTop: '20px' }}>{action}</div>}
        </div>
    );
}
