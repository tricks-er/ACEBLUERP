const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { readDb, writeDb } = require('../store');
const { requireAuth } = require('../middleware/auth');
const { requireDiscord } = require('./discord');

const router = express.Router();

// Calcule le prochain numéro d'article disponible pour un onglet donné.
// Ex: EMS avec E1, E2, E3 existants → "E4"
// Ex: Lexique Rp → "43" (numéro numérique simple)
function nextArticleNumber(db, categoryId) {
  const category = db.categories.find(c => c.id === categoryId);
  if (!category) return null;

  const existingRules = db.rules.filter(r => r.categoryId === categoryId);

  // Prefixe selon le slug
  const prefixMap = {
    'police': 'P',
    'gouvernement': 'G',
    'ems': 'E',
    'illegal': 'I',
  };
  const prefix = prefixMap[category.slug] || '';

  if (prefix) {
    // Règles avec ce préfixe : extraire les numéros existants
    const nums = existingRules
      .map(r => {
        const m = r.title.match(new RegExp(`Article ${prefix}(\\d+)`));
        return m ? parseInt(m[1]) : 0;
      })
      .filter(n => n > 0);
    const max = nums.length ? Math.max(...nums) : 0;
    return `${prefix}${max + 1}`;
  } else {
    // Règles numériques (Lexique RP, etc.)
    const nums = existingRules
      .map(r => {
        const m = r.title.match(/Article (\d+)/);
        return m ? parseInt(m[1]) : 0;
      })
      .filter(n => n > 0);
    const max = nums.length ? Math.max(...nums) : 0;
    return `${max + 1}`;
  }
}

// GET /api/proposals — liste publique de toutes les propositions (triées par date desc)
router.get('/', (req, res) => {
  const db = readDb();
  const proposals = [...db.proposals].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
  res.json(proposals);
});

// GET /api/proposals/next-number/:categoryId — numéro suggéré pour un onglet (public)
router.get('/next-number/:categoryId', (req, res) => {
  const db = readDb();
  const num = nextArticleNumber(db, req.params.categoryId);
  if (!num) return res.status(404).json({ error: 'Onglet introuvable.' });
  res.json({ articleNumber: num });
});

// POST /api/proposals — soumettre une proposition (joueur Discord connecté)
router.post('/', requireDiscord, (req, res) => {
  const { categoryId, suggestedTitle, suggestedContent } = req.body || {};
  const { discordId, discordUsername, discordAvatar } = req.discordUser;

  if (!categoryId || !suggestedTitle?.trim() || !suggestedContent?.trim()) {
    return res.status(400).json({ error: 'Onglet, titre et contenu sont requis.' });
  }

  const db = readDb();

  const category = db.categories.find(c => c.id === categoryId);
  if (!category) return res.status(404).json({ error: 'Onglet introuvable.' });

  // Anti-doublon : 1 proposition en attente par utilisateur par onglet
  const alreadyPending = db.proposals.find(
    p => p.discordId === discordId && p.categoryId === categoryId && p.status === 'pending'
  );
  if (alreadyPending) {
    return res.status(409).json({
      error: `Vous avez déjà une proposition en attente pour l'onglet "${category.label}". Attendez qu'elle soit traitée avant d'en soumettre une autre.`,
    });
  }

  const num = nextArticleNumber(db, categoryId);

  const proposal = {
    id: uuidv4(),
    discordId,
    discordUsername,
    discordAvatar,
    categoryId,
    categoryLabel: category.label,
    suggestedArticleNumber: num,
    suggestedTitle: suggestedTitle.trim(),
    suggestedContent: suggestedContent.trim(),
    status: 'pending', // 'pending' | 'accepted' | 'rejected'
    adminNote: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.proposals.push(proposal);
  writeDb(db);

  res.status(201).json(proposal);
});

// ── Routes admin ─────────────────────────────────────────────────────────────

// GET /api/proposals/admin — toutes les propositions pour l'admin (avec filtre status optionnel)
router.get('/admin', requireAuth, (req, res) => {
  const { status } = req.query;
  const db = readDb();
  let proposals = [...db.proposals].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  if (status) proposals = proposals.filter(p => p.status === status);
  res.json(proposals);
});

// PUT /api/proposals/:id — modifier (titre/contenu/note) et changer le statut (admin)
router.put('/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const { suggestedTitle, suggestedContent, status, adminNote } = req.body || {};

  const db = readDb();
  const proposal = db.proposals.find(p => p.id === id);
  if (!proposal) return res.status(404).json({ error: 'Proposition introuvable.' });

  if (suggestedTitle !== undefined) proposal.suggestedTitle = suggestedTitle.trim();
  if (suggestedContent !== undefined) proposal.suggestedContent = suggestedContent.trim();
  if (status !== undefined) {
    if (!['pending', 'accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Statut invalide.' });
    }
    proposal.status = status;
  }
  if (adminNote !== undefined) proposal.adminNote = adminNote;
  proposal.updatedAt = new Date().toISOString();

  writeDb(db);
  res.json(proposal);
});

// POST /api/proposals/:id/publish — accepte ET publie la proposition dans le règlement (admin)
router.post('/:id/publish', requireAuth, (req, res) => {
  const { id } = req.params;
  const db = readDb();
  const proposal = db.proposals.find(p => p.id === id);
  if (!proposal) return res.status(404).json({ error: 'Proposition introuvable.' });

  const category = db.categories.find(c => c.id === proposal.categoryId);
  if (!category) return res.status(404).json({ error: 'Onglet de destination introuvable.' });

  const maxOrder = db.rules
    .filter(r => r.categoryId === proposal.categoryId)
    .reduce((max, r) => Math.max(max, r.order), -1);

  const newRule = {
    id: uuidv4(),
    categoryId: proposal.categoryId,
    title: proposal.suggestedTitle,
    content: proposal.suggestedContent,
    order: maxOrder + 1,
  };

  db.rules.push(newRule);
  proposal.status = 'accepted';
  proposal.updatedAt = new Date().toISOString();
  writeDb(db);

  res.status(201).json({ rule: newRule, proposal });
});

// DELETE /api/proposals/:id — supprimer une proposition (admin)
router.delete('/:id', requireAuth, (req, res) => {
  const db = readDb();
  if (!db.proposals.find(p => p.id === req.params.id)) {
    return res.status(404).json({ error: 'Proposition introuvable.' });
  }
  db.proposals = db.proposals.filter(p => p.id !== req.params.id);
  writeDb(db);
  res.status(204).end();
});

module.exports = router;
