const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { readDb, writeDb } = require('../store');
const { requireAuth } = require('../middleware/auth');
const { slugify } = require('../utils/slugify');

const router = express.Router();

// GET /api/categories — liste publique des onglets, triés par ordre d'affichage
router.get('/', (req, res) => {
  const db = readDb();
  const categories = [...db.categories].sort((a, b) => a.order - b.order);
  res.json(categories);
});

// POST /api/categories — créer un nouvel onglet (admin)
router.post('/', requireAuth, (req, res) => {
  const { label, icon } = req.body || {};

  if (!label || !label.trim()) {
    return res.status(400).json({ error: "Le nom de l'onglet est requis." });
  }

  const db = readDb();
  const baseSlug = slugify(label) || 'onglet';
  let slug = baseSlug;
  let i = 1;
  while (db.categories.some((c) => c.slug === slug)) {
    slug = `${baseSlug}-${i}`;
    i += 1;
  }

  const maxOrder = db.categories.reduce((max, c) => Math.max(max, c.order), -1);

  const category = {
    id: uuidv4(),
    slug,
    label: label.trim(),
    icon: icon || 'book',
    order: maxOrder + 1,
  };

  db.categories.push(category);
  writeDb(db);

  res.status(201).json(category);
});

// PUT /api/categories/:id — modifier un onglet (admin)
router.put('/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const { label, icon, order } = req.body || {};

  const db = readDb();
  const category = db.categories.find((c) => c.id === id);

  if (!category) {
    return res.status(404).json({ error: 'Onglet introuvable.' });
  }

  if (label !== undefined) {
    if (!label.trim()) {
      return res.status(400).json({ error: "Le nom de l'onglet ne peut pas être vide." });
    }
    category.label = label.trim();
  }
  if (icon !== undefined) category.icon = icon;
  if (order !== undefined) category.order = order;

  writeDb(db);
  res.json(category);
});

// PUT /api/categories/reorder — réordonner tous les onglets en une seule fois (admin)
router.put('/reorder/all', requireAuth, (req, res) => {
  const { orderedIds } = req.body || {};
  if (!Array.isArray(orderedIds)) {
    return res.status(400).json({ error: 'orderedIds doit être un tableau de UUID.' });
  }

  const db = readDb();
  orderedIds.forEach((id, index) => {
    const category = db.categories.find((c) => c.id === id);
    if (category) category.order = index;
  });

  writeDb(db);
  res.json(db.categories.sort((a, b) => a.order - b.order));
});

// DELETE /api/categories/:id — supprimer un onglet et ses règlements associés (admin)
router.delete('/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const db = readDb();

  const exists = db.categories.some((c) => c.id === id);
  if (!exists) {
    return res.status(404).json({ error: 'Onglet introuvable.' });
  }

  db.categories = db.categories.filter((c) => c.id !== id);
  db.rules = db.rules.filter((r) => r.categoryId !== id);

  writeDb(db);
  res.status(204).end();
});

module.exports = router;
