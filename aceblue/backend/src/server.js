require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDb } = require('./store');

const authRoutes      = require('./routes/auth');
const categoryRoutes  = require('./routes/categories');
const ruleRoutes      = require('./routes/rules');
const settingsRoutes  = require('./routes/settings');
const slideRoutes     = require('./routes/slides');
const teamRoutes      = require('./routes/team');
const analyticsRoutes = require('./routes/analytics');
const staffRoutes     = require('./routes/staff');
const discordRoutes   = require('./routes/discord');
const proposalRoutes  = require('./routes/proposals');

const app = express();

const corsOrigin = process.env.CORS_ORIGIN;
const selfUrl    = process.env.RENDER_EXTERNAL_URL;
app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (corsOrigin && origin === corsOrigin) return callback(null, true);
    if (selfUrl && origin === selfUrl) return callback(null, true);
    if (/^https?:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) return callback(null, true);
    callback(new Error('Origine non autorisée par CORS'));
  },
}));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth',      authRoutes);
app.use('/api/categories',categoryRoutes);
app.use('/api/rules',     ruleRoutes);
app.use('/api/settings',  settingsRoutes);
app.use('/api/slides',    slideRoutes);
app.use('/api/team',      teamRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/staff',     staffRoutes);
app.use('/api/discord',   discordRoutes);
app.use('/api/proposals', proposalRoutes);

// ── Frontend statique (build Vite → backend/public) ───────────────────────
const FRONTEND_DIST = path.join(__dirname, '..', 'public');
app.use(express.static(FRONTEND_DIST));
app.get(/^\/(?!api\/).*/, (req, res) => {
  res.sendFile(path.join(FRONTEND_DIST, 'index.html'), (err) => {
    if (err) res.status(404).send('Site non trouvé — lance "npm run build" dans frontend/');
  });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Erreur interne.' });
});

const PORT = process.env.PORT || 5000;

async function start() {
  await initDb();
  app.listen(PORT, () => console.log(`ACE BLUE (API + site) sur le port ${PORT}`));
}

start().catch((err) => {
  console.error('Échec du démarrage du serveur :', err);
  process.exit(1);
});
