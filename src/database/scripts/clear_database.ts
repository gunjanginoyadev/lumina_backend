import fs from 'fs';
import path from 'path';
import { pool } from '../../config/db';

async function clearDatabase() {
    const resetDatabaseFile = path.join(__dirname, '../migrations/reset_database.sql');

    const sql = fs.readFileSync(
        resetDatabaseFile,
        'utf-8'
    );
    await pool.query(sql);

    console.log('✅ Reset database');
    process.exit(0);
}

clearDatabase();