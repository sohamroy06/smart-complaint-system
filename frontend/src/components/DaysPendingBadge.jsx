/**
 * Calculate the number of full days since creation.
 */
export function calculateDaysPending(createdAt) {
    const now = new Date();
    const diffMs = now - new Date(createdAt);
    return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * Days Pending Badge — color-coded by age.
 *   0–1 day  → green
 *   2 days   → yellow
 *   3+ days  → red
 */
export default function DaysPendingBadge({ createdAt }) {
    const days = calculateDaysPending(createdAt);

    let colorClass = 'days-green';
    if (days >= 3) colorClass = 'days-red';
    else if (days >= 2) colorClass = 'days-yellow';

    const label = days === 0 ? 'Today' : days === 1 ? '1 day pending' : `${days} days pending`;

    return (
        <span className={`days-badge ${colorClass}`}>
            <span style={{ fontSize: '0.65rem' }}>
                {days >= 3 ? '🔴' : days >= 2 ? '🟡' : '🟢'}
            </span>
            {label}
        </span>
    );
}
