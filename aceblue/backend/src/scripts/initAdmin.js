// Script à exécuter avec `npm run init-admin`
// Crée ou met à jour l'unique compte administrateur à partir des variables
// ADMIN_EMAIL et ADMIN_PASSWORD définies dans le fichier .env

require('dotenv').config();
const bcrypt = require('bcryptjs');
const { initDb, readDb, writeDb } = require('../store');

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.error('ADMIN_EMAIL et ADMIN_PASSWORD doivent être définis dans le fichier .env');
    process.exit(1);
  }

  if (password.length < 8) {
    console.error('Le mot de passe admin doit contenir au moins 8 caractères.');
    process.exit(1);
  }

  await initDb();
  const db = readDb();
  const passwordHash = await bcrypt.hash(password, 10);

  db.admin = { email: email.toLowerCase().trim(), passwordHash };
  await writeDb(db);

  console.log('Compte administrateur initialisé avec succès.');
  console.log('  Email :', db.admin.email);
  console.log('Vous pouvez maintenant vous connecter depuis la page de connexion admin.');
}

main().catch((err) => {
  console.error('Erreur lors de l\'initialisation du compte admin :', err);
  process.exit(1);
});
