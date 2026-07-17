const express = require('express');
const { readDb, writeDb } = require('../store');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// GET /api/settings — réglages publics du site (textes du header/hero, liens)
router.get('/', (req, res) => {
  const db = readDb();
  res.json(db.settings);
});

// PUT /api/settings — modifier les réglages du site (admin)
router.put('/', requireAuth, (req, res) => {
  const db = readDb();
  db.settings = { ...db.settings, ...req.body };
  writeDb(db);
  res.json(db.settings);
});

module.exports = router;
