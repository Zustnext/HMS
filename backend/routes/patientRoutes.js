const express = require('express');
const router = express.Router();
const { registerPatient, bookAppointment, getAppointments } = require('../controllers/patientController');
const { verifyToken, authorize } = require('../middleware/authMiddleware');

router.post('/register', verifyToken, authorize(['Receptionist', 'Admin']), registerPatient);
router.post('/book', verifyToken, authorize(['Receptionist', 'Admin']), bookAppointment);
router.get('/', verifyToken, getAppointments);

module.exports = router;
