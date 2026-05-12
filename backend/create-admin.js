require('dotenv').config();
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

async function createAdmin() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME || 'university_eoffice',
        port: process.env.DB_PORT || 3306
    });

    try {
        // Generate password hash
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('admin123', salt);

        // Check if user exists
        const [existing] = await connection.query(
            "SELECT id FROM users WHERE email = ?",
            ['newadmin@university.edu']
        );

        if (existing.length > 0) {
            console.log('User already exists!');
            return;
        }

        // Insert new admin
        const [result] = await connection.query(
            `INSERT INTO users (name, email, password, role, department_id, is_active) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            ['New Admin', 'newadmin@university.edu', hashedPassword, 'admin', null, true]
        );

        console.log(`✅ Admin user created successfully!`);
        console.log(`   Email: newadmin@university.edu`);
        console.log(`   Password: admin123`);
        console.log(`   ID: ${result.insertId}`);

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await connection.end();
    }
}

createAdmin();