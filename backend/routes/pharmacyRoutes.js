const express = require('express');
const router = express.Router();
const { getPendingPrescriptions, generateBill, payBill } = require('../controllers/pharmacyController');
const { verifyToken, authorize } = require('../middleware/authMiddleware');

router.get('/pending', verifyToken, authorize(['Pharmacist', 'Admin']), getPendingPrescriptions);
router.post('/generate-bill', verifyToken, authorize(['Pharmacist', 'Admin']), generateBill);
router.post('/pay', verifyToken, authorize(['Pharmacist', 'Admin']), payBill);

module.exports = router;
