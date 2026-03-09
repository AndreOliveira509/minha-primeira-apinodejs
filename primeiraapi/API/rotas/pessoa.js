// Importar o Express
const express = require('express');

// Criar o objeto router, responsável por gerenciar nossas rotas
const router = express.Router();

// VETOR, ÍNDICE PARA CADASTRO E ROTAS
// Vetor de pessoas com código, nome, idade e cidade
let pessoas = [
  { "codigo": 1, "nome": "Ana Souza", "idade": 28, "cidade": "São Paulo" },
  { "codigo": 2, "nome": "Bruno Oliveira", "idade": 34, "cidade": "Rio de Janeiro" },
  { "codigo": 3, "nome": "Carla Mendes", "idade": 22, "cidade": "Belo Horizonte" },
  { "codigo": 4, "nome": "Diego Lima", "idade": 40, "cidade": "Curitiba" },
  { "codigo": 5, "nome": "Eduarda Costa", "idade": 30, "cidade": "Porto Alegre" },
  { "codigo": 6, "nome": "Felipe Rocha", "idade": 26, "cidade": "Brasília" },
  { "codigo": 7, "nome": "Gabriela Martins", "idade": 31, "cidade": "Recife" },
  { "codigo": 8, "nome": "Henrique Silva", "idade": 29, "cidade": "Fortaleza" },
  { "codigo": 9, "nome": "Isabela Ferreira", "idade": 25, "cidade": "Salvador" },
  { "codigo": 10, "nome": "João Pedro Ramos", "idade": 33, "cidade": "Natal" }
];

// Índice cadastro
let indicePessoa = 11;

// GET / - Lista todas as pessoas do vetor
router.get('/', (req, res) => {
  res.status(200).json(pessoas);
});

// GET /:codigo - Busca uma pessoa pelo código
router.get('/:codigo', (req, res) => {
  const codigo = parseInt(req.params.codigo);
  const pessoa = pessoas.find(obj => obj.codigo == codigo);

  if (pessoa) {
    res.status(200).json(pessoa);
  } else {
    res.status(404).json({ message: 'Pessoa nao encontrada' });
  }
})

// POST / - Cadastra nova pessoa no vetor
router.post('/', (req, res) => {
  const { nome, idade, cidade } = req.body;

  if (!nome || !idade || !cidade) {
    return res.status(400).json({ mensagem: "Nome, idade e cidade são obrigatórios." });
  }

  const novaPessoa = {
    codigo: indicePessoa++,
    nome,
    idade,
    cidade
  };

  pessoas.push(novaPessoa);
  res.status(201).json(novaPessoa);
});

// PUT /:codigo - Atualiza pessoa no vetor
router.put('/:codigo', (req, res) => {
  const codigo = parseInt(req.params.codigo);
  const indice = pessoas.findIndex(p => p.codigo === codigo);

  if (indice == -1) {
    return res.status(404).json({ mensagem: 'Pessoa não encontrada.' });
  }

  const { nome, idade, cidade } = req.body;

  if (!nome || !idade || !cidade) {
    return res.status(400).json({ mensagem: 'Nome, idade e cidade são obrigatórios.' });
  }

  pessoas[indice] = { codigo, nome, idade, cidade };
  res.status(200).json(pessoas[indice]);
});

// DELETE /:codigo - Remove pessoa do vetor
router.delete('/:codigo', (req, res) => {
  const codigo = parseInt(req.params.codigo);
  const indice = pessoas.findIndex(p => p.codigo === codigo);

  if (indice == -1) {
    return res.status(404).json({ mensagem: 'Pessoa não encontrada.' });
  }

  pessoas.splice(indice, 1);
  res.status(200).json({ mensagem: 'Pessoa removida com sucesso.' });
});

module.exports = router;