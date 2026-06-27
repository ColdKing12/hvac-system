const express = require('express');
const router = express.Router();
const pool = require('../../config/database');
const auth = require('../middleware/auth');

// GET /api/clientes — listar todos
router.get('/', auth, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM clientes ORDER BY nome ASC'
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// GET /api/clientes/:id — buscar um
router.get('/:id', auth, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM clientes WHERE id = $1', [req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ erro: 'Cliente não encontrado' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// POST /api/clientes — criar
router.post('/', auth, async (req, res) => {
  const { nome, cnpj, resp, tel, email, endereco } = req.body;
  if (!nome) return res.status(400).json({ erro: 'Nome obrigatório' });
  try {
    const result = await pool.query(
      'INSERT INTO clientes (nome,cnpj,resp,tel,email,endereco) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
      [nome, cnpj, resp, tel, email, endereco]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// PUT /api/clientes/:id — atualizar
router.put('/:id', auth, async (req, res) => {
  const { nome, cnpj, resp, tel, email, endereco } = req.body;
  try {
    const result = await pool.query(
      'UPDATE clientes SET nome=$1,cnpj=$2,resp=$3,tel=$4,email=$5,endereco=$6 WHERE id=$7 RETURNING *',
      [nome, cnpj, resp, tel, email, endereco, req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ erro: 'Cliente não encontrado' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// DELETE /api/clientes/:id — excluir
router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM clientes WHERE id = $1', [req.params.id]);
    res.json({ mensagem: 'Cliente excluído com sucesso' });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

module.exports = router;
