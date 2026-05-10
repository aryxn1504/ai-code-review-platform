const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const connectionString = 'postgresql://postgres:garima25012@db.azjsrcgovehnqrtfyxby.supabase.co:5432/postgres';

async function initDb() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('Connected to Supabase');
    
    const sql = fs.readFileSync(path.join(__dirname, '../init.sql'), 'utf8');
    await client.query(sql);
    console.log('✅ Schema initialized successfully');
  } catch (err) {
    console.error('❌ Error initializing schema:', err);
  } finally {
    await client.end();
  }
}

initDb();
