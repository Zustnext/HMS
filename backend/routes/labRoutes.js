const express = require('express');
const router = express.Router();
const { getPendingTests, updateLabResult } = require('../controllers/labController');
const { verifyToken, authorize } = require('../middleware/authMiddleware');

router.get('/pending', verifyToken, authorize(['LabTechnician', 'Admin']), getPendingTests);
router.post('/update', verifyToken, authorize(['LabTechnician', 'Admin']), updateLabResult);

module.exports = router;
