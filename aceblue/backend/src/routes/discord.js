// Route OAuth2 Discord pour la connexion des joueurs (pas les admins).
// Flux : GET /api/discord/login → redirect Discord → GET /api/discord/callback → JWT session joueur
const express = require('express');
const crypto = require('crypto');
const { readDb, writeDb } = require('../store');

const router = express.Router();

const DISCORD_CLIENT_ID     = process.env.DISCORD_CLIENT_ID;
const DISCORD_CLIENT_SECRET = process.env.DISCORD_CLIENT_SECRET;
const DISCORD_REDIRECT_URI  = process.env.DISCORD_REDIRECT_URI || 'http://localhost:5000/api/discord/callback';
const FRONTEND_URL          = process.env.FRONTEND_URL || 'http://localhost:5173';
const SESSION_TTL_MS        = 7 * 24 * 60 * 60 * 1000; // 7 jours

// Purge des sessions expirées (appelée à chaque lecture)
function purgeSessions(db) {
  const now = Date.now();
  const before = db.discordSessions.length;
  db.discordSessions = db.discordSessions.filter(s => new Date(s.expiresAt).getTime() > now);
  return db.discordSessions.length < before;
}

// GET /api/discord/login — redirige vers la page d'autorisation Discord
router.get('/login', (req, res) => {
  if (!DISCORD_CLIENT_ID) {
    return res.status(500).json({ error: 'DISCORD_CLIENT_ID non configuré dans .env' });
  }
  const params = new URLSearchParams({
    client_id: DISCORD_CLIENT_ID,
    redirect_uri: DISCORD_REDIRECT_URI,
    response_type: 'code',
    scope: 'identify',
    // state anti-CSRF simple
    state: crypto.randomBytes(16).toString('hex'),
  });
  res.redirect(`https://discord.com/api/oauth2/authorize?${params}`);
});

// GET /api/discord/callback — reçoit le code Discord, échange contre un token, crée la session
router.get('/callback', async (req, res) => {
  const { code } = req.query;
  if (!code) return res.redirect(`${FRONTEND_URL}/propositions?error=no_code`);

  try {
    // Échange du code contre un access_token Discord
    const tokenRes = await fetch('https://discord.com/api/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: DISCORD_CLIENT_ID,
        client_secret: DISCORD_CLIENT_SECRET,
        grant_type: 'authorization_code',
        code,
        redirect_uri: DISCORD_REDIRECT_URI,
      }),
    });
    const tokenData = await tokenRes.json();
    if (!tokenData.access_token) throw new Error('Pas d\'access_token Discord');

    // Récupération du profil Discord
    const userRes = await fetch('https://discord.com/api/users/@me', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const user = await userRes.json();
    if (!user.id) throw new Error('Profil Discord introuvable');

    const avatarUrl = user.avatar
      ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png`
      : `https://cdn.discordapp.com/embed/avatars/${parseInt(user.discriminator || '0') % 5}.png`;

    // Création de la session joueur dans la DB
    const sessionToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();

    const db = readDb();
    purgeSessions(db);
    // Supprime l'ancienne session du même utilisateur si elle existe
    db.discordSessions = db.discordSessions.filter(s => s.discordId !== user.id);
    db.discordSessions.push({
      token: sessionToken,
      discordId: user.id,
      discordUsername: user.username || user.global_name || 'Utilisateur',
      discordAvatar: avatarUrl,
      expiresAt,
    });
    writeDb(db);

    // Redirige vers le frontend avec le token dans l'URL (récupéré par React puis stocké en localStorage)
    res.redirect(`${FRONTEND_URL}/propositions?discord_token=${sessionToken}`);
  } catch (err) {
    console.error('[discord/callback]', err.message);
    res.redirect(`${FRONTEND_URL}/propositions?error=auth_failed`);
  }
});

// GET /api/discord/me — vérifie et retourne le profil Discord de la session courante
router.get('/me', (req, res) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Non connecté.' });

  const db = readDb();
  purgeSessions(db);
  const session = db.discordSessions.find(s => s.token === token);
  if (!session) return res.status(401).json({ error: 'Session expirée ou invalide. Reconnectez-vous.' });

  res.json({
    discordId: session.discordId,
    discordUsername: session.discordUsername,
    discordAvatar: session.discordAvatar,
  });
});

// POST /api/discord/logout — invalide la session
router.post('/logout', (req, res) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (token) {
    const db = readDb();
    db.discordSessions = db.discordSessions.filter(s => s.token !== token);
    writeDb(db);
  }
  res.status(204).end();
});

// Middleware exporté pour protéger les routes joueurs connectés
function requireDiscord(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Connexion Discord requise.' });

  const db = readDb();
  const session = db.discordSessions.find(s => s.token === token);
  if (!session || new Date(session.expiresAt).getTime() < Date.now()) {
    return res.status(401).json({ error: 'Session Discord expirée. Reconnectez-vous.' });
  }
  req.discordUser = {
    discordId: session.discordId,
    discordUsername: session.discordUsername,
    discordAvatar: session.discordAvatar,
  };
  next();
}

module.exports = router;
module.exports.requireDiscord = requireDiscord;
