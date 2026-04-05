const db = require('../db');

// Register Patient
const registerPatient = async (req, res) => {
    const { name, age, gender, contact, address } = req.body;
    try {
        const [result] = await db.execute(
            'INSERT INTO patients (name, age, gender, contact, address) VALUES (?, ?, ?, ?, ?)',
            [name, age, gender, contact, address]
        );
        res.status(201).json({ id: result.insertId, message: 'Patient registered successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Book Appointment
const bookAppointment = async (req, res) => {
    const { patient_id, appointment_date } = req.body;
    try {
        const [result] = await db.execute(
            'INSERT INTO appointments (patient_id, appointment_date) VALUES (?, ?)',
            [patient_id, appointment_date || new Date()]
        );
        res.status(201).json({ id: result.insertId, message: 'Appointment booked successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get All Appointments
const getAppointments = async (req, res) => {
    try {
        const [rows] = await db.execute(`
      SELECT a.*, p.name as patient_name, p.age, p.gender, ia.doctor_review_notes 
      FROM appointments a 
      JOIN patients p ON a.patient_id = p.id
      LEFT JOIN ipd_admissions ia ON a.id = ia.appointment_id
      ORDER BY a.appointment_date DESC
    `);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { registerPatient, bookAppointment, getAppointments };
