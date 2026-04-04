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

// Middleware
app.use(cors());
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
