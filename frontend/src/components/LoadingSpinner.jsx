export default function LoadingSpinner({ message = 'Loading...' }) {
    return (
        <div style={{
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            padding: '80px 24px', gap: '16px',
        }}>
            <div
                className="animate-spin"
                style={{
                    width: '36px', height: '36px',
                    border: '3px solid var(--surface-high)',
                    borderTopColor: 'var(--primary)',
                    borderRadius: '50%',
                }}
            />
            <div style={{
                fontSize: '0.9rem', fontWeight: 600,
                color: 'var(--on-surface-muted)',
            }}>
                {message}
            </div>
        </div>
    );
}
