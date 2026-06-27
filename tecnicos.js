const express = require('express');
const router = express.Router();
const pool = require('../../config/database');
const auth = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM tecnicos WHERE ativo=true ORDER BY nome');
    res.json(result.rows);
  } catch (err) { res.status(500).json({ erro: err.message }); }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM tecnicos WHERE id=$1', [req.params.id]);
    if (!result.rows[0]) return res.status(404).json({ erro: 'Técnico não encontrado' });
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ erro: err.message }); }
});

router.post('/', auth, async (req, res) => {
  const { nome, tel, email } = req.body;
  if (!nome) return res.status(400).json({ erro: 'Nome obrigatório' });
  const ini = nome.split(' ').slice(0,2).map(p=>p[0]).join('').toUpperCase();
  try {
    const result = await pool.query(
      'INSERT INTO tecnicos (nome,ini,tel,email) VALUES ($1,$2,$3,$4) RETURNING *',
      [nome, ini, tel, email]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ erro: err.message }); }
});

router.put('/:id', auth, async (req, res) => {
  const { nome, tel, email } = req.body;
  const ini = nome ? nome.split(' ').slice(0,2).map(p=>p[0]).join('').toUpperCase() : '';
  try {
    const result = await pool.query(
      'UPDATE tecnicos SET nome=$1,ini=$2,tel=$3,email=$4 WHERE id=$5 RETURNING *',
      [nome, ini, tel, email, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ erro: err.message }); }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('UPDATE tecnicos SET ativo=false WHERE id=$1', [req.params.id]);
    res.json({ mensagem: 'Técnico desativado' });
  } catch (err) { res.status(500).json({ erro: err.message }); }
});

module.exports = router;
