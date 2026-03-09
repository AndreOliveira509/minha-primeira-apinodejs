const express = require('express');
const cors = require('cors');
const app = express();

// Importar as rotas
const pessoaRouter = require('./rotas/pessoa');      // Lógica de Vetor
const pessoaMysqlRouter = require('./rotas/pessoamysql'); // Lógica de Banco de Dados

app.use(cors());
app.use(express.json());

// Rota para o Vetor (Em Memória)
app.use('/pessoa', pessoaRouter);

// Rota para o MySQL (Banco de Dados)
app.use('/pessoamysql', pessoaMysqlRouter);

app.listen(8080, () => {
    console.log('Servidor rodando na porta 8080');
    console.log('Vetor: http://localhost:8080/pessoa');
    console.log('MySQL: http://localhost:8080/pessoamysql');
});