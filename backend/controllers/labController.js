const db = require('../db');

// Get Pending Lab Tests
const getPendingTests = async (req, res) => {
    try {
        const [rows] = await db.execute(`
      SELECT l.*, p.name as patient_name, a.appointment_date 
      FROM lab_orders l
      JOIN appointments a ON l.appointment_id = a.id
      JOIN patients p ON a.patient_id = p.id
      WHERE l.status = "Pending"
    `);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Update Lab Result
const updateLabResult = async (req, res) => {
    const { lab_order_id, result, price } = req.body;
    const technician_id = req.user.id;
    try {
        await db.execute(
            'UPDATE lab_orders SET result = ?, status = "Completed", technician_id = ?, price = ? WHERE id = ?',
            [result, technician_id, price || 0, lab_order_id]
        );

        // Check if all lab orders for this appointment are completed
        const [labOrder] = await db.execute('SELECT appointment_id FROM lab_orders WHERE id = ?', [lab_order_id]);
        const appointment_id = labOrder[0].appointment_id;

        const [pending] = await db.execute('SELECT count(*) as count FROM lab_orders WHERE appointment_id = ? AND status = "Pending"', [appointment_id]);

        if (pending[0].count === 0) {
            await db.execute('UPDATE appointments SET status = "LabCompleted" WHERE id = ?', [appointment_id]);
        }

        res.json({ message: 'Lab result updated' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getPendingTests, updateLabResult };
