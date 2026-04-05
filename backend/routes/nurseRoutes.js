const express = require('express');
const router = express.Router();
const { addVitals } = require('../controllers/nurseController');
const { verifyToken, authorize } = require('../middleware/authMiddleware');

router.post('/vitals', verifyToken, authorize(['Nurse', 'Admin']), addVitals);

module.exports = router;
