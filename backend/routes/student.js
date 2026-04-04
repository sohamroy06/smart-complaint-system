const express = require('express');
const { getStudentByEnrollment } = require('../controllers/studentController');

const router = express.Router();

// Public — used by student portal for enrollment verification + form auto-fill
router.get('/:enrollmentNumber', getStudentByEnrollment);

module.exports = router;
