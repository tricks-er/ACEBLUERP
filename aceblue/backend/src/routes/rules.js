const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { readDb, writeDb } = require('../store');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// GET /api/rules — liste publique de tous les règlements (optionnellement filtrés par onglet)
router.get('/', (req, res) => {
  const { categoryId } = req.query;
  const db = readDb();

  let rules = db.rules;
  if (categoryId) {
    rules = rules.filter((r) => r.categoryId === categoryId);
  }

  rules = [...rules].sort((a, b) => a.order - b.order);
  res.json(rules);
});

// POST /api/rules — créer un nouvel article de règlement (admin)
router.post('/', requireAuth, (req, res) => {
  const { categoryId, title, content } = req.body || {};

  if (!categoryId || !title || !title.trim()) {
    return res.status(400).json({ error: "L'onglet et le titre du règlement sont requis." });
  }

  const db = readDb();
  const category = db.categories.find((c) => c.id === categoryId);
  if (!category) {
    return res.status(404).json({ error: 'Onglet introuvable.' });
  }

  const rulesInCategory = db.rules.filter((r) => r.categoryId === categoryId);
  const maxOrder = rulesInCategory.reduce((max, r) => Math.max(max, r.order), -1);

  const rule = {
    id: uuidv4(),
    categoryId,
    title: title.trim(),
    content: content ? content.trim() : '',
    order: maxOrder + 1,
  };

  db.rules.push(rule);
  writeDb(db);

  res.status(201).json(rule);
});

// PUT /api/rules/:id — modifier un article de règlement (admin)
router.put('/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const { title, content, categoryId, order } = req.body || {};

  const db = readDb();
  const rule = db.rules.find((r) => r.id === id);

  if (!rule) {
    return res.status(404).json({ error: 'Règlement introuvable.' });
  }

  if (categoryId !== undefined) {
    const category = db.categories.find((c) => c.id === categoryId);
    if (!category) {
      return res.status(404).json({ error: 'Onglet de destination introuvable.' });
    }
    rule.categoryId = categoryId;
  }
  if (title !== undefined) {
    if (!title.trim()) {
      return res.status(400).json({ error: 'Le titre ne peut pas être vide.' });
    }
    rule.title = title.trim();
  }
  if (content !== undefined) rule.content = content.trim();
  if (order !== undefined) rule.order = order;

  writeDb(db);
  res.json(rule);
});

// PUT /api/rules/reorder/all — réordonner les règlements d'un onglet (admin)
router.put('/reorder/all', requireAuth, (req, res) => {
  const { orderedIds } = req.body || {};
  if (!Array.isArray(orderedIds)) {
    return res.status(400).json({ error: 'orderedIds doit être un tableau de UUID.' });
  }

  const db = readDb();
  orderedIds.forEach((id, index) => {
    const rule = db.rules.find((r) => r.id === id);
    if (rule) rule.order = index;
  });

  writeDb(db);
  res.json(db.rules);
});

// DELETE /api/rules/:id — supprimer un article de règlement (admin)
router.delete('/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const db = readDb();

  const exists = db.rules.some((r) => r.id === id);
  if (!exists) {
    return res.status(404).json({ error: 'Règlement introuvable.' });
  }

  db.rules = db.rules.filter((r) => r.id !== id);
  writeDb(db);

  res.status(204).end();
});

module.exports = router;
