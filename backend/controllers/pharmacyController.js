const db = require('../db');

// Get Pending Prescriptions for Pharmacy
const getPendingPrescriptions = async (req, res) => {
    try {
        const [rows] = await db.execute(`
      SELECT p.*, pt.name as patient_name, pt.age, a.id as appointment_id
      FROM prescriptions p
      JOIN consultations c ON p.consultation_id = c.id
      JOIN appointments a ON c.appointment_id = a.id
      JOIN patients pt ON a.patient_id = pt.id
      WHERE a.status NOT IN ("Discharged", "Paid")
    `);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Generate Bill
const generateBill = async (req, res) => {
    const { appointment_id, consultation_fee, medicine_fee, ipd_fee } = req.body;
    try {
        // Calculate lab fees from completed orders
        const [labRows] = await db.execute(
            'SELECT SUM(price) as total_lab_fee FROM lab_orders WHERE appointment_id = ? AND status = "Completed"',
            [appointment_id]
        );
        const lab_fee = labRows[0].total_lab_fee || 0;

        // Calculate IPD fees if applicable
        const [ipdRows] = await db.execute(
            'SELECT admitted_at, discharged_at FROM ipd_admissions WHERE appointment_id = ? AND status = "Discharged"',
            [appointment_id]
        );
        let calculated_ipd_fee = parseFloat(ipd_fee || 0);
        if (ipdRows.length > 0) {
            const admittedAt = new Date(ipdRows[0].admitted_at);
            const dischargedAt = new Date(ipdRows[0].discharged_at || new Date());
            const diffTime = Math.abs(dischargedAt - admittedAt);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
            calculated_ipd_fee = diffDays * 2000; // 2000 per day mock rate
        }

        const total_amount = parseFloat(consultation_fee || 0) + parseFloat(lab_fee) + parseFloat(medicine_fee || 0) + parseFloat(calculated_ipd_fee);
        const [result] = await db.execute(
            'INSERT INTO bills (appointment_id, consultation_fee, lab_fee, medicine_fee, ipd_fee, total_amount) VALUES (?, ?, ?, ?, ?, ?)',
            [appointment_id, consultation_fee, lab_fee, medicine_fee, calculated_ipd_fee, total_amount]
        );
        res.status(201).json({ id: result.insertId, total_amount, message: 'Bill generated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Pay Bill & Discharge
const payBill = async (req, res) => {
    const { bill_id } = req.body;
    try {
        const [bill] = await db.execute('SELECT appointment_id FROM bills WHERE id = ?', [bill_id]);
        const appointment_id = bill[0].appointment_id;

        await db.execute('UPDATE bills SET status = "Paid" WHERE id = ?', [bill_id]);
        await db.execute('UPDATE appointments SET status = "Discharged" WHERE id = ?', [appointment_id]);

        // Bed release is handled by ipdController.requestDischarge

        res.json({ message: 'Payment successful and patient discharged' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getPendingPrescriptions, generateBill, payBill };
