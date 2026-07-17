const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { readDb, writeDb } = require('../store');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// GET /api/team — liste publique des membres de l'équipe, triés par ordre d'affichage
router.get('/', (req, res) => {
  const db = readDb();
  const members = [...db.teamMembers].sort((a, b) => a.order - b.order);
  res.json(members);
});

// POST /api/team — créer un nouveau membre (admin)
router.post('/', requireAuth, (req, res) => {
  const { name, role, avatarUrl, bio, discordUrl, socialUrl } = req.body || {};

  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Le nom du membre est requis.' });
  }

  const db = readDb();
  const maxOrder = db.teamMembers.reduce((max, m) => Math.max(max, m.order), -1);

  const member = {
    id: uuidv4(),
    order: maxOrder + 1,
    name: name.trim(),
    role: role || '',
    avatarUrl: avatarUrl || '',
    bio: bio || '',
    discordUrl: discordUrl || '',
    socialUrl: socialUrl || '',
  };

  db.teamMembers.push(member);
  writeDb(db);

  res.status(201).json(member);
});

// PUT /api/team/:id — modifier un membre (admin)
router.put('/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const { name, role, avatarUrl, bio, discordUrl, socialUrl, order } = req.body || {};

  const db = readDb();
  const member = db.teamMembers.find((m) => m.id === id);

  if (!member) {
    return res.status(404).json({ error: 'Membre introuvable.' });
  }

  if (name !== undefined) {
    if (!name.trim()) {
      return res.status(400).json({ error: 'Le nom ne peut pas être vide.' });
    }
    member.name = name.trim();
  }
  if (role !== undefined) member.role = role;
  if (avatarUrl !== undefined) member.avatarUrl = avatarUrl;
  if (bio !== undefined) member.bio = bio;
  if (discordUrl !== undefined) member.discordUrl = discordUrl;
  if (socialUrl !== undefined) member.socialUrl = socialUrl;
  if (order !== undefined) member.order = order;

  writeDb(db);
  res.json(member);
});

// PUT /api/team/reorder/all — réordonner les membres (admin)
router.put('/reorder/all', requireAuth, (req, res) => {
  const { orderedIds } = req.body || {};
  if (!Array.isArray(orderedIds)) {
    return res.status(400).json({ error: 'orderedIds doit être un tableau de UUID.' });
  }

  const db = readDb();
  orderedIds.forEach((id, index) => {
    const member = db.teamMembers.find((m) => m.id === id);
    if (member) member.order = index;
  });

  writeDb(db);
  res.json(db.teamMembers.sort((a, b) => a.order - b.order));
});

// DELETE /api/team/:id — supprimer un membre (admin)
router.delete('/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const db = readDb();

  const exists = db.teamMembers.some((m) => m.id === id);
  if (!exists) {
    return res.status(404).json({ error: 'Membre introuvable.' });
  }

  db.teamMembers = db.teamMembers.filter((m) => m.id !== id);
  writeDb(db);

  res.status(204).end();
});

module.exports = router;
