const express = require('express');
const { getAllComplaints, assignTechnician, getAnalytics, toggleUrgent, getTechnicians } = require('../controllers/adminController');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate, requireAdmin);

router.get('/complaints', getAllComplaints);
router.get('/analytics', getAnalytics);
router.get('/technicians', getTechnicians);
router.patch('/assign/:complaintId', assignTechnician);
router.patch('/complaints/:id/urgent', toggleUrgent);

module.exports = router;
