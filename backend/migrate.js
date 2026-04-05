const db = require('./db');

async function migrate() {
    try {
        console.log('Running migrations...');

        // Add doctor_review_notes if missing
        try {
            await db.execute('ALTER TABLE ipd_admissions ADD COLUMN doctor_review_notes TEXT AFTER status;');
            console.log('Added doctor_review_notes to ipd_admissions');
        } catch (err) {
            console.log('doctor_review_notes already exists or table not found');
        }

        console.log('Migration completed!');
        process.exit(0);
    } catch (err) {
        console.error('Migration failed:', err);
        process.exit(1);
    }
}

migrate();
