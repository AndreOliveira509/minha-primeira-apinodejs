// Importar a dependência do Express
const express = require('express');

// Criar um objeto de rota
const router = express.Router();

// Importa a conexão com o banco de dados MySQL
// Assumindo que você criou um pool de conexões com mysql2/promise
const db = require('../conexao/conexao');

// GET /pessoas - Lista todas as pessoas
router.get('/', async (req, res) => {
    try {
        // No mysql2/promise, a query retorna um array onde a primeira posição [0] são as linhas do banco
        const [pessoas] = await db.query('SELECT * FROM pessoas');
        res.json(pessoas);
    } catch (err) {
        res.status(500).json({ erro: 'Erro ao buscar pessoas', detalhes: err.message });
    }
});

// GET /pessoas/:codigo - Busca uma pessoa por ID
router.get('/:codigo', async (req, res) => {
    const id = req.params.codigo;

    try {
        const [pessoas] = await db.query('SELECT * FROM pessoas WHERE codigo = ?', [id]);

        // Se o array voltar vazio, a pessoa não existe
        if (pessoas.length === 0) {
            return res.status(404).json({ mensagem: 'Pessoa não encontrada.' });
        }

        // Retorna o primeiro (e único) resultado
        res.json(pessoas[0]);
    } catch (err) {
        res.status(500).json({ erro: 'Erro ao buscar a pessoa', detalhes: err.message });
    }
});

// POST /pessoas - Cadastra uma nova pessoa
router.post('/', async (req, res) => {
    const { nome, idade, cidade } = req.body;

    if (!nome || !idade || !cidade) {
        return res.status(400).json({ mensagem: 'Nome, idade e cidade são obrigatórios.' });
    }

    try {
        const [resultado] = await db.query(
            'INSERT INTO pessoas (nome, idade, cidade) VALUES (?, ?, ?)',
            [nome, idade, cidade]
        );

        // insertId contém o ID gerado automaticamente pelo banco
        res.status(201).json({ codigo: resultado.insertId, nome, idade, cidade });
    } catch (err) {
        res.status(500).json({ erro: 'Erro ao cadastrar pessoa', detalhes: err.message });
    }
});

// PUT /pessoas/:codigo - Atualiza todos os campos de uma pessoa
router.put('/:codigo', async (req, res) => {
    const id = req.params.codigo;
    const { nome, idade, cidade } = req.body;

    if (!nome || !idade || !cidade) {
        return res.status(400).json({ mensagem: 'Nome, idade e cidade são obrigatórios.' });
    }

    try {
        const [resultado] = await db.query(
            'UPDATE pessoas SET nome = ?, idade = ?, cidade = ? WHERE codigo = ?',
            [nome, idade, cidade, id]
        );

        // affectedRows diz quantas linhas foram modificadas
        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensagem: 'Pessoa não encontrada.' });
        }

        res.status(200).json({ codigo: id, nome, idade, cidade });
    } catch (err) {
        res.status(500).json({ erro: 'Erro ao atualizar pessoa', detalhes: err.message });
    }
});

// PATCH /pessoas/:codigo - Atualiza parcialmente os campos de uma pessoa
router.patch('/:codigo', async (req, res) => {
    const id = req.params.codigo;
    const { nome, idade, cidade } = req.body;

    const camposParaAtualizar = [];
    const valores = [];

    // Monta a query dinamicamente dependendo do que foi enviado
    if (nome !== undefined) { camposParaAtualizar.push('nome = ?'); valores.push(nome); }
    if (idade !== undefined) { camposParaAtualizar.push('idade = ?'); valores.push(idade); }
    if (cidade !== undefined) { camposParaAtualizar.push('cidade = ?'); valores.push(cidade); }

    if (camposParaAtualizar.length === 0) {
        return res.status(400).json({ mensagem: 'Nenhum campo informado para atualização.' });
    }

    // O ID sempre tem que ser o último valor no array para bater com o WHERE
    valores.push(id);

    const query = `UPDATE pessoas SET ${camposParaAtualizar.join(', ')} WHERE codigo = ?`;

    try {
        const [resultado] = await db.query(query, valores);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensagem: 'Pessoa não encontrada.' });
        }

        res.status(200).json({ codigo: id, mensagem: 'Campos atualizados com sucesso' });
    } catch (err) {
        res.status(500).json({ erro: 'Erro ao atualizar parcialmente a pessoa', detalhes: err.message });
    }
});

// DELETE /pessoas/:codigo - Remove uma pessoa pelo ID
router.delete('/:codigo', async (req, res) => {
    const id = req.params.codigo;

    try {
        const [resultado] = await db.query('DELETE FROM pessoas WHERE codigo = ?', [id]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensagem: 'Pessoa não encontrada.' });
        }

        res.status(200).json({ mensagem: 'Pessoa removida com sucesso.' });
    } catch (err) {
        res.status(500).json({ erro: 'Erro ao remover pessoa', detalhes: err.message });
    }
});

// Exporta todas as rotas para uso no app principal
module.exports = router;