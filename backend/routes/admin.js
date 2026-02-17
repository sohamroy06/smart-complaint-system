const express = require('express');
const { getAllComplaints, assignTechnician, getAnalytics } = require('../controllers/adminController');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate, requireAdmin);

router.get('/complaints', getAllComplaints);
router.get('/analytics', getAnalytics);
router.patch('/assign/:complaintId', assignTechnician);

module.exports = router;
