const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { readDb, writeDb } = require('../store');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// GET /api/slides — liste publique des diapos, triées par ordre d'affichage
router.get('/', (req, res) => {
  const db = readDb();
  const slides = [...db.slides].sort((a, b) => a.order - b.order);
  res.json(slides);
});

// POST /api/slides — créer une nouvelle diapo (admin)
router.post('/', requireAuth, (req, res) => {
  const { title, text, imageUrl, elements } = req.body || {};

  const db = readDb();
  const maxOrder = db.slides.reduce((max, s) => Math.max(max, s.order), -1);

  const defaultElements = [
    { id: uuidv4(), type: 'title', x: 8, y: 12, width: 50 },
    { id: uuidv4(), type: 'text', x: 8, y: 32, width: 50 },
    ...(imageUrl ? [{ id: uuidv4(), type: 'image', x: 58, y: 15, width: 34 }] : []),
  ];

  const slide = {
    id: uuidv4(),
    order: maxOrder + 1,
    title: title || '',
    text: text || '',
    imageUrl: imageUrl || '',
    // Position/taille libres de chaque élément sur la diapo (en %, pour rester responsive).
    // Si l'admin a déjà positionné les blocs dans l'éditeur avant le premier enregistrement,
    // on respecte ces positions plutôt que d'écraser avec la mise en page par défaut.
    elements: Array.isArray(elements) && elements.length
      ? elements.map((el) => ({
          id: el.id && !String(el.id).startsWith('tmp-') ? el.id : uuidv4(),
          type: el.type,
          x: Math.max(0, Math.min(100, Number(el.x) || 0)),
          y: Math.max(0, Math.min(100, Number(el.y) || 0)),
          width: Math.max(5, Math.min(100, Number(el.width) || 30)),
        }))
      : defaultElements,
  };

  db.slides.push(slide);
  writeDb(db);

  res.status(201).json(slide);
});

// PUT /api/slides/:id — modifier le contenu d'une diapo (admin)
router.put('/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const { title, text, imageUrl, order, elements } = req.body || {};

  const db = readDb();
  const slide = db.slides.find((s) => s.id === id);

  if (!slide) {
    return res.status(404).json({ error: 'Diapo introuvable.' });
  }

  if (title !== undefined) slide.title = title;
  if (text !== undefined) slide.text = text;
  if (order !== undefined) slide.order = order;

  if (imageUrl !== undefined) {
    const hadImage = !!slide.imageUrl;
    slide.imageUrl = imageUrl;
    // Si on vient d'ajouter une image et qu'aucun élément image n'existe encore, on le crée
    if (imageUrl && !hadImage && !slide.elements.some((e) => e.type === 'image')) {
      slide.elements.push({ id: uuidv4(), type: 'image', x: 58, y: 15, width: 34 });
    }
    // Si on retire l'image, on retire aussi l'élément correspondant
    if (!imageUrl) {
      slide.elements = slide.elements.filter((e) => e.type !== 'image');
    }
  }

  // Sauvegarde la position/taille des blocs (titre/texte/image) telle que définie
  // dans l'éditeur visuel. C'est ce qui permet au glisser-déposer d'être persisté.
  if (Array.isArray(elements)) {
    slide.elements = elements.map((el) => ({
      id: el.id && !String(el.id).startsWith('tmp-') ? el.id : uuidv4(),
      type: el.type,
      x: Math.max(0, Math.min(100, Number(el.x) || 0)),
      y: Math.max(0, Math.min(100, Number(el.y) || 0)),
      width: Math.max(5, Math.min(100, Number(el.width) || 30)),
    }));
  }

  writeDb(db);
  res.json(slide);
});

// PUT /api/slides/:id/elements — modifier la position/taille des éléments d'une diapo (admin)
// Utilisé lors du glisser-déposer dans l'éditeur.
router.put('/:id/elements', requireAuth, (req, res) => {
  const { id } = req.params;
  const { elements } = req.body || {};

  if (!Array.isArray(elements)) {
    return res.status(400).json({ error: 'elements doit être un tableau.' });
  }

  const db = readDb();
  const slide = db.slides.find((s) => s.id === id);

  if (!slide) {
    return res.status(404).json({ error: 'Diapo introuvable.' });
  }

  slide.elements = elements.map((el) => ({
    id: el.id || uuidv4(),
    type: el.type,
    x: Math.max(0, Math.min(100, Number(el.x) || 0)),
    y: Math.max(0, Math.min(100, Number(el.y) || 0)),
    width: Math.max(5, Math.min(100, Number(el.width) || 30)),
  }));

  writeDb(db);
  res.json(slide);
});

// PUT /api/slides/reorder/all — réordonner toutes les diapos (admin)
router.put('/reorder/all', requireAuth, (req, res) => {
  const { orderedIds } = req.body || {};
  if (!Array.isArray(orderedIds)) {
    return res.status(400).json({ error: 'orderedIds doit être un tableau de UUID.' });
  }

  const db = readDb();
  orderedIds.forEach((id, index) => {
    const slide = db.slides.find((s) => s.id === id);
    if (slide) slide.order = index;
  });

  writeDb(db);
  res.json(db.slides.sort((a, b) => a.order - b.order));
});

// DELETE /api/slides/:id — supprimer une diapo (admin)
router.delete('/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const db = readDb();

  const exists = db.slides.some((s) => s.id === id);
  if (!exists) {
    return res.status(404).json({ error: 'Diapo introuvable.' });
  }

  db.slides = db.slides.filter((s) => s.id !== id);
  writeDb(db);

  res.status(204).end();
});

module.exports = router;
