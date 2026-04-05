const db = require('./db');

async function fixBedCounts() {
    try {
        console.log('Re-synchronizing bed counts...');
        const [wards] = await db.execute('SELECT * FROM wards');

        for (const ward of wards) {
            const [count] = await db.execute('SELECT COUNT(*) as count FROM ipd_admissions WHERE ward_id = ? AND status = "Recovering"', [ward.id]);
            const actualAdmitted = count[0].count;
            const correctAvailable = ward.total_beds - actualAdmitted;

            if (ward.available_beds !== correctAvailable) {
                console.log(`Fixing Ward ${ward.name}: ${ward.available_beds} -> ${correctAvailable}`);
                await db.execute('UPDATE wards SET available_beds = ? WHERE id = ?', [correctAvailable, ward.id]);
            } else {
                console.log(`Ward ${ward.name} is already correct.`);
            }
        }

        console.log('Done.');
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

fixBedCounts();
