// backend/db.js
const mysql = require('mysql2/promise');

// Konfigurasi koneksi dari variabel lingkungan
const dbConfig = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

// Membuat connection pool
const pool = mysql.createPool(dbConfig);

module.exports = pool;