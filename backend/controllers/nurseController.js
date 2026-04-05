const db = require('../db');

// Add Vitals
const addVitals = async (req, res) => {
    const { appointment_id, bp, pulse, temperature, weight, nurse_notes } = req.body;
    try {
        await db.execute(
            'INSERT INTO vitals (appointment_id, bp, pulse, temperature, weight, nurse_notes) VALUES (?, ?, ?, ?, ?, ?)',
            [appointment_id, bp, pulse, temperature, weight, nurse_notes]
        );
        // Update appointment status
        await db.execute('UPDATE appointments SET status = "VitalsTaken" WHERE id = ?', [appointment_id]);
        res.status(201).json({ message: 'Vitals recorded successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { addVitals };
