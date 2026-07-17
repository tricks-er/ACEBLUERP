// Script à exécuter UNE SEULE FOIS, depuis votre ordinateur, pour transférer
// les données existantes de backend/data/db.json vers Upstash Redis.
//
// Utilisation :
//   cd backend
//   npm install
//   node src/scripts/migrateToUpstash.js
//
// Par défaut, il lit backend/data/db.json. Vous pouvez donner un autre chemin :
//   node src/scripts/migrateToUpstash.js chemin/vers/mon-db.json

require('dotenv').config();
const fs = require('fs');
const path = require('path');

const UPSTASH_URL   = process.env.UPSTASH_REDIS_REST_URL;
const UPSTASH_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
const REDIS_KEY      = 'aceblue-db';

async function main() {
  if (!UPSTASH_URL || !UPSTASH_TOKEN) {
    console.error(
      'UPSTASH_REDIS_REST_URL et UPSTASH_REDIS_REST_TOKEN doivent être définis.\n' +
      'Créez un fichier backend/.env avec ces deux variables (copiées depuis le dashboard Upstash).'
    );
    process.exit(1);
  }

  const dbPath = process.argv[2]
    ? path.resolve(process.argv[2])
    : path.resolve(__dirname, '..', '..', 'data', 'db.json');

  if (!fs.existsSync(dbPath)) {
    console.error('Fichier introuvable :', dbPath);
    process.exit(1);
  }

  let data;
  try {
    data = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));
  } catch (err) {
    console.error('db.json invalide :', err.message);
    process.exit(1);
  }

  console.log(`Lecture de ${dbPath} :`);
  console.log(`  - ${(data.categories || []).length} onglets`);
  console.log(`  - ${(data.rules || []).length} règles`);
  console.log(`  - ${(data.slides || []).length} diapos WIKI`);
  console.log(`  - ${(data.teamMembers || []).length} membres d'équipe`);
  console.log(`  - ${(data.staffIds || []).length} identifiants staff`);
  console.log(`  - compte admin ${data.admin ? 'présent' : 'ABSENT ⚠️'}`);

  console.log('\nEnvoi vers Upstash...');
  const res = await fetch(`${UPSTASH_URL}/set/${REDIS_KEY}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${UPSTASH_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    console.error('❌ Échec de l\'envoi vers Upstash :', res.status, await res.text());
    process.exit(1);
  }

  console.log('✅ Données envoyées avec succès. Rechargez votre site : tout devrait être de retour.');
}

main().catch((err) => {
  console.error('Erreur :', err);
  process.exit(1);
});
