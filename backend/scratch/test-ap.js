const { Client } = require('pg');
const connectionString = 'postgresql://postgres.azjsrcgovehnqrtfyxby:garima25012@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres';

async function test() {
  const client = new Client({ connectionString, ssl: { rejectUnauthorized: false } });
  try {
    await client.connect();
    console.log('SUCCESS: ap-southeast-1 works!');
  } catch (err) {
    console.error('FAIL: ap-southeast-1 failed', err.message);
  } finally {
    await client.end();
  }
}
test();
