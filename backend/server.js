const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const authRoutes = require('./routes/auth');
const complaintRoutes = require('./routes/complaints');
const technicianRoutes = require('./routes/technician');
const adminRoutes = require('./routes/admin');
const studentRoutes = require('./routes/student');
const { checkAndEscalate, autoCloseResolved } = require('./utils/escalation');

const app = express();
const PORT = process.env.PORT || 5000;

const normalizeOrigin = (value) =>
    (value || '').trim().toLowerCase().replace(/\/+$/, '');

const allowedOriginEntries = (process.env.CORS_ORIGIN || '')
    .split(',')
    .map((origin) => normalizeOrigin(origin))
    .filter(Boolean);

const allowedOrigins = allowedOriginEntries.filter((entry) => !entry.includes('*'));
const wildcardOrigins = allowedOriginEntries.filter((entry) => entry.includes('*'));

const isNetlifyOrigin = (origin) => {
    try {
        const hostname = new URL(origin).hostname.toLowerCase();
        return hostname.endsWith('.netlify.app') || hostname === 'netlify.app';
    } catch {
        return false;
    }
};

const isWildcardMatch = (origin) => {
    let hostname;
    try {
        hostname = new URL(origin).hostname.toLowerCase();
    } catch {
        return false;
    }

    return wildcardOrigins.some((pattern) => {
        if (!pattern.startsWith('*.')) {
            return false;
        }
        const suffix = pattern.slice(2);
        return hostname === suffix || hostname.endsWith(`.${suffix}`);
    });
};

const corsOptions = {
    origin: (origin, callback) => {
        const normalizedOrigin = normalizeOrigin(origin);

        // Allow server-to-server, curl, and same-origin requests without an Origin header.
        if (!normalizedOrigin) {
            return callback(null, true);
        }

        // If no env config is provided, allow localhost dev origins by default.
        if (
            allowedOriginEntries.length === 0 &&
            (normalizedOrigin.startsWith('http://localhost:') || normalizedOrigin.startsWith('http://127.0.0.1:'))
        ) {
            return callback(null, true);
        }

        // In production, if CORS_ORIGIN was not configured yet, allow Netlify origins so the app remains usable.
        if (allowedOriginEntries.length === 0 && isNetlifyOrigin(normalizedOrigin)) {
            return callback(null, true);
        }

        if (allowedOrigins.includes(normalizedOrigin) || isWildcardMatch(normalizedOrigin)) {
            return callback(null, true);
        }

        return callback(null, false);
    },
    credentials: true,
};

// Middleware
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/technician', technicianRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/students', studentRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Run escalation check + auto-close every 30 minutes
setInterval(async () => {
    await checkAndEscalate();
    await autoCloseResolved();
}, 30 * 60 * 1000);

// Global error handler
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
    console.log(`🚀 Campus Grievance Management System — server running on http://localhost:${PORT}`);
    // Run initial checks on startup
    checkAndEscalate().catch(console.error);
    autoCloseResolved().catch(console.error);
});
