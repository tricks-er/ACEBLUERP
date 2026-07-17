const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { readDb, writeDb } = require('../store');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const MAX_EVENTS = 20000; // limite de sécurité pour ne pas faire grossir le fichier indéfiniment

// POST /api/analytics/track — enregistre un événement de navigation (PUBLIC, appelé par le site)
// type: 'tab_click'  -> un visiteur a cliqué sur un onglet (tabKey, tabLabel)
// type: 'tab_duration' -> un visiteur a passé du temps sur un onglet avant de le quitter
//                         (tabKey, tabLabel, durationMs)
router.post('/track', (req, res) => {
  const { type, tabKey, tabLabel, durationMs } = req.body || {};

  if (!type || !tabKey) {
    return res.status(400).json({ error: 'type et tabKey sont requis.' });
  }
  if (!['tab_click', 'tab_duration'].includes(type)) {
    return res.status(400).json({ error: 'type invalide.' });
  }
  // Ignore les durées aberrantes (onglet laissé ouvert toute la nuit, etc.)
  if (type === 'tab_duration') {
    const ms = Number(durationMs);
    if (!Number.isFinite(ms) || ms <= 0 || ms > 1000 * 60 * 30) {
      return res.status(204).end();
    }
  }

  const db = readDb();

  db.analytics.events.push({
    id: uuidv4(),
    type,
    tabKey,
    tabLabel: tabLabel || tabKey,
    durationMs: type === 'tab_duration' ? Math.round(Number(durationMs)) : undefined,
    timestamp: new Date().toISOString(),
  });

  // Purge des événements les plus anciens si la limite est dépassée
  if (db.analytics.events.length > MAX_EVENTS) {
    db.analytics.events = db.analytics.events.slice(db.analytics.events.length - MAX_EVENTS);
  }

  writeDb(db);
  res.status(204).end();
});

// GET /api/analytics/summary — données agrégées pour le dashboard admin (admin)
// Query params optionnels : ?since=ISO_DATE pour filtrer une période
router.get('/summary', requireAuth, (req, res) => {
  const db = readDb();
  const { since } = req.query;

  let events = db.analytics.events;
  if (since) {
    const sinceDate = new Date(since);
    if (!isNaN(sinceDate.getTime())) {
      events = events.filter((e) => new Date(e.timestamp) >= sinceDate);
    }
  }

  // Regroupement par onglet (tabKey)
  const byTab = {};
  for (const event of events) {
    if (!byTab[event.tabKey]) {
      byTab[event.tabKey] = {
        tabKey: event.tabKey,
        tabLabel: event.tabLabel,
        clicks: 0,
        durations: [],
      };
    }
    const bucket = byTab[event.tabKey];
    // Toujours garder le libellé le plus récent rencontré
    bucket.tabLabel = event.tabLabel;

    if (event.type === 'tab_click') {
      bucket.clicks += 1;
    } else if (event.type === 'tab_duration' && typeof event.durationMs === 'number') {
      bucket.durations.push(event.durationMs);
    }
  }

  const tabs = Object.values(byTab).map((bucket) => {
    const totalDuration = bucket.durations.reduce((sum, d) => sum + d, 0);
    const avgDurationMs = bucket.durations.length ? Math.round(totalDuration / bucket.durations.length) : 0;
    return {
      tabKey: bucket.tabKey,
      tabLabel: bucket.tabLabel,
      clicks: bucket.clicks,
      visits: bucket.durations.length,
      avgDurationMs,
      totalDurationMs: totalDuration,
    };
  });

  // Tri par nombre de clics décroissant pour un affichage cohérent
  tabs.sort((a, b) => b.clicks - a.clicks);

  const totals = {
    totalClicks: tabs.reduce((sum, t) => sum + t.clicks, 0),
    totalVisits: tabs.reduce((sum, t) => sum + t.visits, 0),
    totalEvents: events.length,
  };

  res.json({ tabs, totals });
});

// DELETE /api/analytics — réinitialise toutes les statistiques (admin)
router.delete('/', requireAuth, (req, res) => {
  const db = readDb();
  db.analytics.events = [];
  writeDb(db);
  res.status(204).end();
});

module.exports = router;
