require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.LIVE_DATABASE_URL,
    ssl: false, // Set to true if your PostgreSQL server requires SSL
});

pool.on('connect', () => {
    console.log('Connected to PostgreSQL database');
});

pool.on('error', (err) => {
    console.error('Unexpected error on idle client', err);
    process.exit(-1);
});

// Test the connection
pool.query('SELECT NOW()', (err, res) => {
    if (err) {
        console.error('Database connection test failed:', err);
    } else {
        console.log('Database connection test successful:', res.rows[0]);
    }
});

module.exports = pool;