const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { readDb } = require('../store');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/login — connexion de l'administrateur
router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ error: 'Email et mot de passe requis.' });
  }

  const db = readDb();
  if (!db.admin) {
    return res.status(500).json({
      error: "Aucun compte administrateur n'a été configuré sur ce serveur. Exécutez `npm run init-admin` côté backend.",
    });
  }

  const normalizedEmail = String(email).toLowerCase().trim();
  if (normalizedEmail !== db.admin.email) {
    return res.status(401).json({ error: 'Email ou mot de passe incorrect.' });
  }

  const valid = await bcrypt.compare(password, db.admin.passwordHash);
  if (!valid) {
    return res.status(401).json({ error: 'Email ou mot de passe incorrect.' });
  }

  const token = jwt.sign(
    { email: db.admin.email, role: 'admin' },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '12h' }
  );

  res.json({ token, admin: { email: db.admin.email } });
});

// GET /api/auth/me — vérifie la validité de la session courante
router.get('/me', requireAuth, (req, res) => {
  res.json({ admin: { email: req.admin.email } });
});

module.exports = router;
