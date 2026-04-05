const db = require('./db');

async function verify() {
    try {
        const [rows] = await db.execute('DESCRIBE ipd_admissions');
        console.log('ipd_admissions columns:', rows.map(r => r.Field));

        const [uRows] = await db.execute('DESCRIBE users');
        console.log('users columns:', uRows.map(r => r.Field));

        process.exit(0);
    } catch (err) {
        console.error('Verification failed:', err);
        process.exit(1);
    }
}

verify();
