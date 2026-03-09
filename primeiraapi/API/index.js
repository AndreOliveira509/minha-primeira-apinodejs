// importando o express
const express = require('express');

// Importa o cors
const cors = require('cors');

// criando a instancia do app express
const app = express();

// Importa a conexão com o banco de dados
const db = require('../conexao/conexao');

// Habilitar o CORSconst db = require('../conexao/conexao');
app.use(cors());

// Habilitar o uso de JSON no corpo das requisições
app.use(express.json());

// Importa as rotas definidas em pessoamysql.js
const pessoaRouter = require('./rotas/pessoamysql');

// Usa o router definido para o caminho "/pessoa"
app.use('/pessoa', pessoaRouter);

// Iniciar o servidor
app.listen(8080, () => {
    console.log('Servidor rodando na porta 8080');
});