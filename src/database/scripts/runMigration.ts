import fs from 'fs';
import path from 'path';
import { pool } from '../../config/db';

async function runMigrations() {
  const migrationsPath = path.join(__dirname, '../migrations');

  const files = fs.readdirSync(migrationsPath);

  for (const file of files) {
    const sql = fs.readFileSync(
      path.join(migrationsPath, file),
      'utf-8'
    );

    console.log(`Running: ${file}`);
    await pool.query(sql);
  }

  console.log('✅ All migrations executed');
  process.exit(0);
}

runMigrations();