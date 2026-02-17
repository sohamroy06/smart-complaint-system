const express = require('express');
const { getMyComplaints, updateComplaintStatus } = require('../controllers/technicianController');
const { authenticate, requireTechnician } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate, requireTechnician);

router.get('/complaints', getMyComplaints);
router.patch('/complaints/:id', updateComplaintStatus);

module.exports = router;
