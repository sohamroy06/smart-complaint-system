const HOSTEL_COLORS = {
    'Punjab House':    { bg: 'rgba(255, 181, 71, 0.08)', color: '#FFB547', icon: '🏠' },
    'UP House':        { bg: 'rgba(59, 191, 250, 0.08)', color: '#3BBFFA', icon: '🏠' },
    'Rajasthan House': { bg: 'rgba(105, 246, 184, 0.08)', color: '#69F6B8', icon: '🏠' },
    'Nepal House':     { bg: 'rgba(255, 132, 57, 0.08)',  color: '#FF8439', icon: '🏠' },
};

export default function HostelBadge({ hostel, roomNumber }) {
    const config = HOSTEL_COLORS[hostel] || { bg: 'rgba(123,139,173,0.08)', color: '#7B8BAD', icon: '🏠' };

    return (
        <span
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 12px',
                borderRadius: '12px',
                fontSize: '0.78rem',
                fontWeight: 600,
                background: config.bg,
                color: config.color,
            }}
        >
            {config.icon} {hostel}{roomNumber ? ` · ${roomNumber}` : ''}
        </span>
    );
}
