const express = require('express');
const {
    createComplaint,
    trackComplaint,
    confirmResolution,
    getComplaintsByPhone,
} = require('../controllers/complaintController');

const router = express.Router();

// ── Public routes ─────────────────────────────────────────────────────────────
router.post('/', createComplaint);                         // Submit complaint
router.get('/track/:trackingId', trackComplaint);          // Track by tracking ID
router.post('/:id/confirm', confirmResolution);            // Student confirms resolution
router.get('/phone/:phoneNumber', getComplaintsByPhone);   // [NEW] Track all by phone number

module.exports = router;
