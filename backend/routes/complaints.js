const express = require('express');
const { createComplaint, trackComplaint, confirmResolution } = require('../controllers/complaintController');

const router = express.Router();

// Public routes
router.post('/', createComplaint);
router.get('/track/:trackingId', trackComplaint);
router.post('/:id/confirm', confirmResolution);

module.exports = router;
