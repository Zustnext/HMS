const express = require('express');
const router = express.Router();
const doctorController = require('../controllers/doctorController');
const { verifyToken, authorize } = require('../middleware/authMiddleware');

router.post('/consultation', verifyToken, authorize(['Doctor', 'Admin']), doctorController.addConsultation);
router.get('/lab-results', verifyToken, authorize(['Doctor', 'Admin']), doctorController.getLabResults);

module.exports = router;
