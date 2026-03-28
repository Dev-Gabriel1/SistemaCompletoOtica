const sql = require('mssql');

const config = {
    server: '127.0.0.1',
    port: 1433,
    user: 'sa',
    password: 'C@rrapatokj123',
    database: 'Ecommerce',
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};

async function testConnection() {
    try {
        console.log('Connecting...', { server: config.server, port: config.port, user: config.user });
        await sql.connect(config);
        console.log('✅ Connection Successful!');
        process.exit(0);
    } catch (err) {
        console.error('❌ Connection Failed.');
        console.log(JSON.stringify(err, null, 2));
        if (err.originalError) {
            console.log('Original Error:', JSON.stringify(err.originalError, null, 2));
        }
        process.exit(1);
    }
}

testConnection();
