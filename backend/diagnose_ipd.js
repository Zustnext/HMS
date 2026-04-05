const db = require('./db');

async function diagnose() {
    try {
        console.log('--- Wards Status ---');
        const [wards] = await db.execute('SELECT * FROM wards');
        console.table(wards);

        console.log('\n--- Active IPD Admissions ---');
        const [active] = await db.execute('SELECT * FROM ipd_admissions WHERE status = "Recovering"');
        console.table(active);

        console.log('\n--- Consistency Check ---');
        for (const ward of wards) {
            const [count] = await db.execute('SELECT COUNT(*) as count FROM ipd_admissions WHERE ward_id = ? AND status = "Recovering"', [ward.id]);
            const expectedAvailable = ward.total_beds - count[0].count;
            if (expectedAvailable !== ward.available_beds) {
                console.warn(`Mismatch in Ward ${ward.name}: Found ${ward.available_beds} available beds, but expected ${expectedAvailable}.`);
            } else {
                console.log(`Ward ${ward.name} is consistent.`);
            }
        }

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

diagnose();
