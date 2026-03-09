const mysql = require('mysql2/promise');

// Criar o pool de conexões
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '', // Senha padrão do XAMPP é vazia
    database: 'api_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Testar a conexão  
pool.query('SELECT 1 + 1 AS result')
    .then(([rows]) => {
        console.log('Conexão testada com sucesso:', rows[0].result);
    })
    .catch(err => {
        console.error('Erro ao testar conexão:', err);
    });

module.exports = pool;