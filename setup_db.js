const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: '.env.local' });

async function setup() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false
    }
  });

  try {
    await client.connect();
    console.log('Connected to Supabase PostgreSQL...');

    const sqlPath = path.join(__dirname, 'scripts', '004_create_ip_tracking.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    console.log('Executing 004_create_ip_tracking.sql...');
    await client.query(sql);

    console.log('Successfully setup ip_usages table!');
  } catch (err) {
    console.error('Error setting up DB:', err);
  } finally {
    await client.end();
  }
}

setup();
