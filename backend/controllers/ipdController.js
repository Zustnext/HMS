const db = require('../db');

// Get Wards
const getWards = async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT * FROM wards');
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Admit Patient to IPD
const admitPatient = async (req, res) => {
    const { appointment_id, ward_id, bed_number } = req.body;
    try {
        await db.execute(
            'INSERT INTO ipd_admissions (appointment_id, ward_id, bed_number) VALUES (?, ?, ?)',
            [appointment_id, ward_id, bed_number]
        );
        await db.execute('UPDATE wards SET available_beds = available_beds - 1 WHERE id = ?', [ward_id]);
        await db.execute('UPDATE appointments SET status = "IPD" WHERE id = ?', [appointment_id]);
        res.status(201).json({ message: 'Patient admitted to IPD' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Add Daily Observation
const addObservation = async (req, res) => {
    const { ipd_id, observation } = req.body;
    const nurse_id = req.user.id;
    try {
        await db.execute(
            'INSERT INTO daily_observations (ipd_id, observation, nurse_id) VALUES (?, ?, ?)',
            [ipd_id, observation, nurse_id]
        );
        res.status(201).json({ message: 'Observation added' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get Pending Admissions (Status IPD but not yet in ipd_admissions table)
const getPendingAdmissions = async (req, res) => {
    try {
        const [rows] = await db.execute(`
            SELECT a.*, p.name as patient_name, p.age, p.gender 
            FROM appointments a
            JOIN patients p ON a.patient_id = p.id
            WHERE a.status = "IPD" 
            AND a.id NOT IN (SELECT appointment_id FROM ipd_admissions)
        `);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get Active IPD Admissions
const getActiveAdmissions = async (req, res) => {
    try {
        const [rows] = await db.execute(`
            SELECT ia.*, p.name as patient_name, p.age, p.gender, w.name as ward_name
            FROM ipd_admissions ia
            JOIN appointments a ON ia.appointment_id = a.id
            JOIN patients p ON a.patient_id = p.id
            JOIN wards w ON ia.ward_id = w.id
            WHERE ia.status = "Recovering"
        `);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get Observations for an admission
const getObservations = async (req, res) => {
    const { ipd_id } = req.query;
    try {
        const [rows] = await db.execute(`
            SELECT do.*, u.full_name as nurse_name 
            FROM daily_observations do
            JOIN users u ON do.nurse_id = u.id
            WHERE do.ipd_id = ?
            ORDER BY do.timestamp DESC
        `, [ipd_id]);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Request Discharge from IPD (Moves to billing)
const requestDischarge = async (req, res) => {
    const { ipd_id } = req.body;
    try {
        const [ipd] = await db.execute('SELECT appointment_id, ward_id FROM ipd_admissions WHERE id = ?', [ipd_id]);
        const appointment_id = ipd[0].appointment_id;
        const ward_id = ipd[0].ward_id;

        await db.execute('UPDATE appointments SET status = "Consulted" WHERE id = ?', [appointment_id]);
        await db.execute('UPDATE ipd_admissions SET status = "Discharged", discharged_at = NOW() WHERE id = ?', [ipd_id]);
        await db.execute('UPDATE wards SET available_beds = available_beds + 1 WHERE id = ?', [ward_id]);

        res.json({ message: 'Discharge requested. Patient moved to billing.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Flag Patient for Doctor Review
const flagToDoctor = async (req, res) => {
    const { ipd_id, notes } = req.body;
    try {
        const [ipd] = await db.execute('SELECT appointment_id FROM ipd_admissions WHERE id = ?', [ipd_id]);
        const appointment_id = ipd[0].appointment_id;
        await db.execute('UPDATE ipd_admissions SET doctor_review_notes = ? WHERE id = ?', [notes, ipd_id]);
        await db.execute('UPDATE appointments SET status = "IPD" WHERE id = ?', [appointment_id]);
        res.json({ message: 'Doctor notified for review.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getWards, admitPatient, addObservation, getPendingAdmissions, getActiveAdmissions, getObservations, requestDischarge, flagToDoctor };
