const fs = require('fs');
const path = require('path');

// ── Stockage des données ────────────────────────────────────────────────
// Deux modes possibles :
//
// 1. Upstash Redis (recommandé en production, notamment sur Render Free qui
//    ne permet pas de disque persistant) : si UPSTASH_REDIS_REST_URL et
//    UPSTASH_REDIS_REST_TOKEN sont définis, toutes les données sont lues et
//    sauvegardées sur Upstash (gratuit, persistant, ne dort jamais).
//
// 2. Fichier local data/db.json (comportement d'origine, pratique en local) :
//    utilisé automatiquement si les variables Upstash ne sont pas définies.
//    ⚠️ NON persistant sur la plupart des hébergeurs (le fichier est effacé
//    à chaque redéploiement/redémarrage si aucun disque persistant n'est
//    attaché).

const UPSTASH_URL   = process.env.UPSTASH_REDIS_REST_URL;
const UPSTASH_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
const REDIS_KEY      = 'aceblue-db';
const USE_UPSTASH    = Boolean(UPSTASH_URL && UPSTASH_TOKEN);

// Repli fichier local (uniquement utilisé si Upstash n'est pas configuré)
const DB_DIR  = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.resolve(__dirname, '..', 'data');
const DB_PATH = path.join(DB_DIR, 'db.json');

const DEFAULT_DB = {
  admin: null,
  settings: {
    siteName: 'ACE BLUE', siteSubtitle: 'ROLEPLAY',
    heroTag: 'SERVEUR FIVEM — ROLEPLAY', heroTitlePrefix: 'ACEBLUE',
    heroTitleHighlight: 'OFFICIEL', heroSubtitle: 'Le serveur RP premium — Site Officiel',
    discordUrl: 'https://discord.gg/', serverUrl: 'fivem://connect/',
  },
  categories: [], rules: [], slides: [], teamMembers: [],
  analytics: { events: [] },
  staffIds: [], staffRules: [],
  proposals: [],       // { id, discordId, discordUsername, discordAvatar, categoryId, suggestedTitle, suggestedContent, status, adminNote, createdAt }
  discordSessions: [], // { token, discordId, discordUsername, discordAvatar, expiresAt }
};

// ── Cache mémoire ──────────────────────────────────────────────────────
// readDb()/writeDb() restent synchrones (comme avant) pour ne rien casser
// dans les 80+ endroits du code qui les appellent déjà. Les données sont
// chargées une fois au démarrage (initDb, à appeler avant app.listen), puis
// servies depuis la mémoire. writeDb() met à jour le cache immédiatement et
// déclenche la sauvegarde (Upstash ou fichier) en arrière-plan.
let dbCache = null;

function migrateDb(data) {
  let changed = false;
  const ensureArr = (key) => { if (!Array.isArray(data[key])) { data[key] = []; changed = true; } };
  ensureArr('slides'); ensureArr('teamMembers'); ensureArr('staffIds');
  ensureArr('staffRules'); ensureArr('proposals'); ensureArr('discordSessions');
  if (!data.analytics || !Array.isArray(data.analytics.events)) {
    data.analytics = { events: [] }; changed = true;
  }
  if (changed) persist(data);
  return data;
}

// ── Upstash (REST) ──────────────────────────────────────────────────────
async function upstashGet() {
  const res = await fetch(`${UPSTASH_URL}/get/${REDIS_KEY}`, {
    headers: { Authorization: `Bearer ${UPSTASH_TOKEN}` },
  });
  if (!res.ok) throw new Error(`Upstash GET a échoué (${res.status})`);
  const { result } = await res.json();
  return result ? JSON.parse(result) : null;
}

async function upstashSet(data) {
  const res = await fetch(`${UPSTASH_URL}/set/${REDIS_KEY}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${UPSTASH_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(`Upstash SET a échoué (${res.status})`);
}

// ── Fichier local ────────────────────────────────────────────────────────
function ensureDbFile() {
  if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });
  if (!fs.existsSync(DB_PATH)) fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DB, null, 2), 'utf-8');
}

function readLocalDb() {
  ensureDbFile();
  try { return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8')); }
  catch (err) { throw new Error('db.json corrompu : ' + err.message); }
}

function writeLocalDb(data) {
  ensureDbFile();
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

// ── API publique ─────────────────────────────────────────────────────────

// À appeler une fois au démarrage du serveur (avant app.listen), et dans
// tout script CLI (seed.js, initAdmin.js) avant le premier readDb().
async function initDb() {
  if (USE_UPSTASH) {
    console.log('[store] Stockage : Upstash Redis (persistant)');
    const remote = await upstashGet();
    dbCache = remote ? migrateDb(remote) : { ...DEFAULT_DB };
    if (!remote) await upstashSet(dbCache);
  } else {
    console.warn(
      '[store] ⚠️ UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN non définis — ' +
      'stockage sur fichier local (' + DB_PATH + '), NON persistant sur la plupart des hébergeurs.'
    );
    dbCache = migrateDb(readLocalDb());
  }
}

function readDb() {
  if (!dbCache) throw new Error('DB non initialisée — appelez et attendez initDb() au démarrage.');
  return dbCache;
}

// Sauvegarde en arrière-plan (non bloquante pour les 80+ appels existants).
// Renvoie la promesse de sauvegarde : les scripts CLI peuvent faire
// `await writeDb(db)` pour être sûrs que la sauvegarde est terminée avant
// de quitter (ex: seed.js, initAdmin.js) ; les routes Express l'ignorent
// simplement, ce qui ne change rien à leur fonctionnement actuel.
function persist(data) {
  return USE_UPSTASH ? upstashSet(data) : Promise.resolve(writeLocalDb(data));
}

function writeDb(data) {
  dbCache = data;
  return persist(data).catch((err) => {
    console.error('[store] ⚠️ Échec de la sauvegarde des données :', err.message);
  });
}

module.exports = { initDb, readDb, writeDb, DB_PATH, DEFAULT_DB, USE_UPSTASH };
