const express = require('express');
const router = express.Router();
const pool = require('../../config/database');
const auth = require('../middleware/auth');

const CHECKLIST_PADRAO = [
  "Limpeza dos filtros","Limpeza da evaporadora","Limpeza da condensadora",
  "Verificação de vazamentos","Medição de corrente elétrica","Medição de tensão",
  "Verificação de pressão","Temperatura de insuflação","Temperatura de retorno","Teste de funcionamento"
];

// GET /api/os — listar todas com joins
router.get('/', auth, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT os.*,
        c.nome  as cliente_nome, c.resp as cliente_resp, c.tel as cliente_tel, c.endereco as cliente_end,
        e.marca as equip_marca, e.modelo as equip_modelo, e.capacidade as equip_cap,
        e.num_serie as equip_serie, e.patrimonio as equip_pat, e.localizacao as equip_local,
        e.dt_ult_manut as equip_ult_manut,
        t.nome  as tecnico_nome, t.ini as tecnico_ini, t.tel as tecnico_tel
      FROM ordens_servico os
      LEFT JOIN clientes c     ON c.id = os.cliente_id
      LEFT JOIN equipamentos e ON e.id = os.equip_id
      LEFT JOIN tecnicos t     ON t.id = os.tecnico_id
      ORDER BY os.data_agenda DESC, os.hora_agenda ASC
    `);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ erro: err.message }); }
});

// GET /api/os/:id — buscar uma OS com checklist e medições
router.get('/:id', auth, async (req, res) => {
  try {
    const osResult = await pool.query(`
      SELECT os.*,
        c.nome as cliente_nome, c.resp as cliente_resp, c.tel as cliente_tel, c.endereco as cliente_end,
        e.marca as equip_marca, e.modelo as equip_modelo, e.capacidade as equip_cap,
        e.num_serie as equip_serie, e.patrimonio as equip_pat, e.localizacao as equip_local,
        e.dt_ult_manut as equip_ult_manut,
        t.nome as tecnico_nome, t.ini as tecnico_ini, t.tel as tecnico_tel
      FROM ordens_servico os
      LEFT JOIN clientes c     ON c.id = os.cliente_id
      LEFT JOIN equipamentos e ON e.id = os.equip_id
      LEFT JOIN tecnicos t     ON t.id = os.tecnico_id
      WHERE os.id = $1
    `, [req.params.id]);

    if (!osResult.rows[0]) return res.status(404).json({ erro: 'OS não encontrada' });

    const ckResult  = await pool.query('SELECT * FROM checklist WHERE os_id=$1 ORDER BY id', [req.params.id]);
    const medResult = await pool.query('SELECT * FROM medicoes WHERE os_id=$1', [req.params.id]);
    const fotResult = await pool.query('SELECT * FROM fotos WHERE os_id=$1 ORDER BY id', [req.params.id]);

    res.json({
      ...osResult.rows[0],
      checklist: ckResult.rows,
      medicoes:  medResult.rows[0] || {},
      fotos:     fotResult.rows
    });
  } catch (err) { res.status(500).json({ erro: err.message }); }
});

// POST /api/os — criar nova OS
router.post('/', auth, async (req, res) => {
  const { cliente_id, equip_id, tecnico_id, tipo, data_agenda, hora_agenda, observacoes, checklist_personalizado } = req.body;
  if (!cliente_id || !tecnico_id || !tipo)
    return res.status(400).json({ erro: 'Cliente, técnico e tipo são obrigatórios' });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Gera código da OS automaticamente
    const countResult = await client.query('SELECT COUNT(*) FROM ordens_servico');
    const num = String(parseInt(countResult.rows[0].count) + 1).padStart(3, '0');
    const codigo = `OS-${num}`;

    const osResult = await client.query(
      `INSERT INTO ordens_servico (codigo,cliente_id,equip_id,tecnico_id,tipo,status,data_agenda,hora_agenda,observacoes)
       VALUES ($1,$2,$3,$4,$5,'Aberta',$6,$7,$8) RETURNING *`,
      [codigo, cliente_id, equip_id||null, tecnico_id, tipo, data_agenda||null, hora_agenda||null, observacoes||'']
    );
    const os = osResult.rows[0];

    // Inserir checklist
    const itens = checklist_personalizado || CHECKLIST_PADRAO;
    for (const item of itens) {
      await client.query('INSERT INTO checklist (os_id,item,ok) VALUES ($1,$2,false)', [os.id, item]);
    }

    // Criar registro de medições vazio
    await client.query('INSERT INTO medicoes (os_id) VALUES ($1)', [os.id]);

    await client.query('COMMIT');
    res.status(201).json({ ...os, codigo });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ erro: err.message });
  } finally {
    client.release();
  }
});

// PUT /api/os/:id — atualizar OS
router.put('/:id', auth, async (req, res) => {
  const { tecnico_id, tipo, status, data_agenda, hora_agenda, observacoes, assinado } = req.body;
  try {
    const result = await pool.query(
      `UPDATE ordens_servico SET
        tecnico_id=$1, tipo=$2, status=$3, data_agenda=$4, hora_agenda=$5,
        observacoes=$6, assinado=$7, atualizado_em=NOW()
       WHERE id=$8 RETURNING *`,
      [tecnico_id, tipo, status, data_agenda||null, hora_agenda||null, observacoes, assinado||false, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ erro: err.message }); }
});

// PATCH /api/os/:id/checklist — atualizar checklist
router.patch('/:id/checklist', auth, async (req, res) => {
  const { itens } = req.body; // [{id, ok}]
  try {
    for (const item of itens) {
      await pool.query('UPDATE checklist SET ok=$1 WHERE id=$2 AND os_id=$3', [item.ok, item.id, req.params.id]);
    }
    res.json({ mensagem: 'Checklist atualizado' });
  } catch (err) { res.status(500).json({ erro: err.message }); }
});

// PATCH /api/os/:id/medicoes — atualizar medições
router.patch('/:id/medicoes', auth, async (req, res) => {
  const { temp_amb, temp_insuf, temp_ret, alta_pres, baixa_pres, corrente, tensao } = req.body;
  try {
    await pool.query(
      `UPDATE medicoes SET temp_amb=$1,temp_insuf=$2,temp_ret=$3,alta_pres=$4,baixa_pres=$5,corrente=$6,tensao=$7
       WHERE os_id=$8`,
      [temp_amb, temp_insuf, temp_ret, alta_pres, baixa_pres, corrente, tensao, req.params.id]
    );
    res.json({ mensagem: 'Medições salvas' });
  } catch (err) { res.status(500).json({ erro: err.message }); }
});

// DELETE /api/os/:id — excluir
router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM ordens_servico WHERE id=$1', [req.params.id]);
    res.json({ mensagem: 'OS excluída' });
  } catch (err) { res.status(500).json({ erro: err.message }); }
});

module.exports = router;
