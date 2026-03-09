// Importar o Express
const express = require('express');

// Criar o objeto router, responsável por gerenciar nossas rotas
const router = express.Router();

// Importar a conexão com o banco de dados
const pool = require('../conexao/conexao');

// Rota para listar todas as pessoas
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM pessoas');
    res.status(200).json(rows);
  } catch (error) {
    res.status(500).json({ mensagem: 'Erro ao buscar pessoas', erro: error.message });
  }
});

// Rota para buscar uma pessoa pelo codigo
router.get('/:codigo', async (req, res) => {
  const codigo = parseInt(req.params.codigo);

  try {
    const [rows] = await pool.query('SELECT * FROM pessoas WHERE codigo = ?', [codigo]);

    if (rows.length > 0) {
      res.status(200).json(rows[0]);
    } else {
      res.status(404).json({ mensagem: 'Pessoa não encontrada' });
    }
  } catch (error) {
    res.status(500).json({ mensagem: 'Erro ao buscar pessoa', erro: error.message });
  }
});

// Rota para cadastrar pessoas   
router.post('/', async (req, res) => {
  const { nome, idade, cidade } = req.body;

  if (!nome || !idade || !cidade) {
    return res.status(400).json({ mensagem: "Nome, idade e cidade são obrigatórios." });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO pessoas (nome, idade, cidade) VALUES (?, ?, ?)',
      [nome, idade, cidade]
    );

    const novaPessoa = {
      codigo: result.insertId,
      nome,
      idade,
      cidade
    };

    res.status(201).json(novaPessoa);
  } catch (error) {
    res.status(500).json({ mensagem: 'Erro ao cadastrar pessoa', erro: error.message });
  }
});

// Rota para atualizar todas as informações de uma pessoa
router.put('/:codigo', async (req, res) => {
  const codigo = parseInt(req.params.codigo);
  const { nome, idade, cidade } = req.body;

  if (!nome || !idade || !cidade) {
    return res.status(400).json({ mensagem: 'Nome, idade e cidade são obrigatórios para PUT.' });
  }

  try {
    const [result] = await pool.query(
      'UPDATE pessoas SET nome = ?, idade = ?, cidade = ? WHERE codigo = ?',
      [nome, idade, cidade, codigo]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ mensagem: 'Pessoa não encontrada.' });
    }

    res.status(200).json({ codigo, nome, idade, cidade });
  } catch (error) {
    res.status(500).json({ mensagem: 'Erro ao atualizar pessoa', erro: error.message });
  }
});

// Rota para atualizar parcialmente as informações de uma pessoa
router.patch('/:codigo', async (req, res) => {
  const codigo = parseInt(req.params.codigo);
  const { nome, idade, cidade } = req.body;

  try {
    // Primeiro, buscar os dados atuais
    const [rows] = await pool.query('SELECT * FROM pessoas WHERE codigo = ?', [codigo]);

    if (rows.length === 0) {
      return res.status(404).json({ mensagem: 'Pessoa não encontrada.' });
    }

    const pessoaAtual = rows[0];
    const novosDados = {
      nome: nome !== undefined ? nome : pessoaAtual.nome,
      idade: idade !== undefined ? idade : pessoaAtual.idade,
      cidade: cidade !== undefined ? cidade : pessoaAtual.cidade
    };

    await pool.query(
      'UPDATE pessoas SET nome = ?, idade = ?, cidade = ? WHERE codigo = ?',
      [novosDados.nome, novosDados.idade, novosDados.cidade, codigo]
    );

    res.status(200).json({ codigo, ...novosDados });
  } catch (error) {
    res.status(500).json({ mensagem: 'Erro ao atualizar pessoa', erro: error.message });
  }
});

// Rota DELETE - Remover pessoa pelo código
router.delete('/:codigo', async (req, res) => {
  const codigo = parseInt(req.params.codigo);

  try {
    const [result] = await pool.query('DELETE FROM pessoas WHERE codigo = ?', [codigo]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ mensagem: 'Pessoa não encontrada.' });
    }

    res.status(200).json({ mensagem: 'Pessoa removida com sucesso.' });
  } catch (error) {
    res.status(500).json({ mensagem: 'Erro ao remover pessoa', erro: error.message });
  }
});

// Exportar rotas
module.exports = router;