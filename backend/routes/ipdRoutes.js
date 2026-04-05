const express = require('express');
const router = express.Router();
const ipdController = require('../controllers/ipdController');
const { verifyToken, authorize } = require('../middleware/authMiddleware');

router.get('/wards', verifyToken, ipdController.getWards);
router.get('/pending-admissions', verifyToken, authorize(['Nurse', 'Doctor', 'Admin', 'Receptionist']), ipdController.getPendingAdmissions);
router.get('/active-admissions', verifyToken, authorize(['Nurse', 'Doctor', 'Admin']), ipdController.getActiveAdmissions);
router.get('/observations', verifyToken, authorize(['Nurse', 'Doctor', 'Admin']), ipdController.getObservations);
router.post('/admit', verifyToken, authorize(['Nurse', 'Doctor', 'Admin']), ipdController.admitPatient);
router.post('/observation', verifyToken, authorize(['Nurse', 'Admin']), ipdController.addObservation);
router.post('/request-discharge', verifyToken, authorize(['Nurse', 'Doctor', 'Admin']), ipdController.requestDischarge);
router.post('/flag-doctor', verifyToken, authorize(['Nurse', 'Admin']), ipdController.flagToDoctor);

module.exports = router;
