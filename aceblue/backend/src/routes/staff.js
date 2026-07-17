const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { readDb, writeDb } = require('../store');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

function normalizeId(value) {
  return String(value || '').trim();
}

// POST /api/staff/verify — vérifie publiquement si un ID donne accès au règlement staff.
// Ne renvoie JAMAIS la liste des ID valides, uniquement un booléen, pour ne pas exposer la liste.
router.post('/verify', (req, res) => {
  const { staffId } = req.body || {};
  const normalized = normalizeId(staffId);

  if (!normalized) {
    return res.status(400).json({ valid: false, error: 'Identifiant requis.' });
  }

  const db = readDb();
  const valid = db.staffIds.some((entry) => entry.value === normalized);

  res.json({ valid });
});

// GET /api/staff/rules — contenu du règlement staff. Protégé par un ID valide envoyé en query
// (revérifié à chaque appel, pour que la révocation d'un ID soit immédiate).
router.get('/rules', (req, res) => {
  const staffId = normalizeId(req.query.staffId);

  if (!staffId) {
    return res.status(401).json({ error: 'Identifiant requis.' });
  }

  const db = readDb();
  const valid = db.staffIds.some((entry) => entry.value === staffId);

  if (!valid) {
    return res.status(403).json({ error: 'Identifiant invalide ou révoqué.' });
  }

  const rules = [...db.staffRules].sort((a, b) => a.order - b.order);
  res.json(rules);
});

// --- Gestion admin des ID autorisés ---

// GET /api/staff/ids — liste des ID autorisés (admin uniquement, jamais exposé publiquement)
router.get('/ids', requireAuth, (req, res) => {
  const db = readDb();
  res.json(db.staffIds);
});

// POST /api/staff/ids — ajouter un nouvel ID autorisé (admin)
router.post('/ids', requireAuth, (req, res) => {
  const { value, label } = req.body || {};
  const normalized = normalizeId(value);

  if (!normalized) {
    return res.status(400).json({ error: "La valeur de l'identifiant est requise." });
  }

  const db = readDb();

  if (db.staffIds.some((entry) => entry.value === normalized)) {
    return res.status(409).json({ error: 'Cet identifiant existe déjà.' });
  }

  const entry = {
    id: uuidv4(),
    value: normalized,
    label: label || '',
    createdAt: new Date().toISOString(),
  };

  db.staffIds.push(entry);
  writeDb(db);

  res.status(201).json(entry);
});

// DELETE /api/staff/ids/:id — révoquer un ID (admin)
router.delete('/ids/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const db = readDb();

  const exists = db.staffIds.some((entry) => entry.id === id);
  if (!exists) {
    return res.status(404).json({ error: 'Identifiant introuvable.' });
  }

  db.staffIds = db.staffIds.filter((entry) => entry.id !== id);
  writeDb(db);

  res.status(204).end();
});

// --- Gestion admin du contenu du règlement staff (CRUD identique aux rules classiques) ---

// GET /api/staff/rules/admin — liste complète pour l'admin (sans avoir besoin d'un staffId)
router.get('/rules/admin', requireAuth, (req, res) => {
  const db = readDb();
  res.json([...db.staffRules].sort((a, b) => a.order - b.order));
});

// POST /api/staff/rules — créer un article du règlement staff (admin)
router.post('/rules', requireAuth, (req, res) => {
  const { title, content } = req.body || {};

  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Le titre est requis.' });
  }

  const db = readDb();
  const maxOrder = db.staffRules.reduce((max, r) => Math.max(max, r.order), -1);

  const rule = {
    id: uuidv4(),
    title: title.trim(),
    content: content ? content.trim() : '',
    order: maxOrder + 1,
  };

  db.staffRules.push(rule);
  writeDb(db);

  res.status(201).json(rule);
});

// PUT /api/staff/rules/:id — modifier un article du règlement staff (admin)
router.put('/rules/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const { title, content, order } = req.body || {};

  const db = readDb();
  const rule = db.staffRules.find((r) => r.id === id);

  if (!rule) {
    return res.status(404).json({ error: 'Règlement introuvable.' });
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

// PUT /api/staff/rules/reorder/all — réordonner le règlement staff (admin)
router.put('/rules/reorder/all', requireAuth, (req, res) => {
  const { orderedIds } = req.body || {};
  if (!Array.isArray(orderedIds)) {
    return res.status(400).json({ error: 'orderedIds doit être un tableau de UUID.' });
  }

  const db = readDb();
  orderedIds.forEach((id, index) => {
    const rule = db.staffRules.find((r) => r.id === id);
    if (rule) rule.order = index;
  });

  writeDb(db);
  res.json(db.staffRules.sort((a, b) => a.order - b.order));
});

// DELETE /api/staff/rules/:id — supprimer un article du règlement staff (admin)
router.delete('/rules/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const db = readDb();

  const exists = db.staffRules.some((r) => r.id === id);
  if (!exists) {
    return res.status(404).json({ error: 'Règlement introuvable.' });
  }

  db.staffRules = db.staffRules.filter((r) => r.id !== id);
  writeDb(db);

  res.status(204).end();
});

module.exports = router;
