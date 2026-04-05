const db = require('../db');

// Add Consultation
const addConsultation = async (req, res) => {
    const { appointment_id, symptoms, diagnosis, treatment_plan, prescriptions, lab_tests, ipd_recommendation } = req.body;
    const doctor_id = req.user.id;

    const connection = await db.getConnection();
    await connection.beginTransaction();

    try {
        const [consResult] = await connection.execute(
            'INSERT INTO consultations (appointment_id, doctor_id, symptoms, diagnosis, treatment_plan) VALUES (?, ?, ?, ?, ?)',
            [appointment_id, doctor_id, symptoms || '', diagnosis || '', treatment_plan || '']
        );
        const consultation_id = consResult.insertId;

        // Add Prescriptions
        if (prescriptions && prescriptions.length > 0) {
            for (const p of prescriptions) {
                await connection.execute(
                    'INSERT INTO prescriptions (consultation_id, medicine_name, dosage, frequency, duration, quantity) VALUES (?, ?, ?, ?, ?, ?)',
                    [consultation_id, p.medicine_name, p.dosage, p.frequency, p.duration, p.quantity || 1]
                );
            }
        }

        // Add Lab Orders
        if (lab_tests && lab_tests.length > 0) {
            for (const test of lab_tests) {
                await connection.execute(
                    'INSERT INTO lab_orders (appointment_id, test_name) VALUES (?, ?)',
                    [appointment_id, test]
                );
            }
            await connection.execute('UPDATE appointments SET status = "LabPending" WHERE id = ?', [appointment_id]);
        } else if (ipd_recommendation) {
            await connection.execute('UPDATE appointments SET status = "IPD" WHERE id = ?', [appointment_id]);
        } else {
            await connection.execute('UPDATE appointments SET status = "Consulted" WHERE id = ?', [appointment_id]);
        }

        await connection.commit();
        res.status(201).json({ message: 'Consultation recorded successfully' });
    } catch (error) {
        await connection.rollback();
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    } finally {
        connection.release();
    }
};

// Get Lab Results for Doctor
const getLabResults = async (req, res) => {
    const { appointment_id } = req.query;
    try {
        const [rows] = await db.execute(
            'SELECT * FROM lab_orders WHERE appointment_id = ? AND status = "Completed"',
            [appointment_id]
        );
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { addConsultation, getLabResults };
