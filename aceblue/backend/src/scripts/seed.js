// Script à exécuter avec `node src/scripts/seed.js`
// Remplit la base avec les onglets et règlements visibles sur la maquette de référence.
// Sans danger à relancer : il écrase uniquement categories/rules, jamais le compte admin.

require('dotenv').config();
const { v4: uuidv4 } = require('uuid');
const { initDb, readDb, writeDb } = require('../store');

function cat(slug, label, icon) {
  return { id: uuidv4(), slug, label, icon };
}

async function main() {
  await initDb();
  const db = readDb();

  const lexique = cat('lexique-rp', 'LEXIQUE RP', 'book');
  const police = cat('police', 'POLICE', 'shield');
  const gouvernement = cat('gouvernement', 'GOUVERNEMENT', 'landmark');
  const ambulance = cat('ambulance', 'AMBULANCE', 'heart');
  const illegal = cat('illegal', 'ILLÉGAL', 'mask');

  db.categories = [lexique, police, gouvernement, ambulance, illegal].map((c, i) => ({
    ...c,
    order: i,
  }));

  const rulesBySlug = {
    'lexique-rp': [
      ['RP — Roleplay', 'Action de jouer un rôle dans le serveur. Vous devez incarner votre personnage en toutes circonstances.'],
      ['HRP — Hors Roleplay', "Toute action ou communication qui sort du rôle joué. À utiliser uniquement en cas d'urgence technique."],
      ['MG — Metagaming', "Utiliser une information obtenue Hors Roleplay (Discord, stream, etc.) dans le jeu de rôle. C'est strictement interdit."],
      ['PL — Powergaming', "Forcer une action sur un autre joueur sans lui laisser de réelle chance de réagir en jeu de rôle."],
      ['RDM — Random Death Match', 'Tuer ou attaquer un joueur sans raison ni mise en scène de roleplay valable au préalable.'],
      ['VDM — Vehicle Death Match', 'Utiliser un véhicule comme arme pour blesser ou tuer un joueur sans contexte de roleplay.'],
      ['FailRP', 'Adopter un comportement totalement incohérent avec la situation ou le personnage incarné.'],
      ['CombatLog', 'Se déconnecter volontairement pendant une phase de roleplay active, notamment en situation de conflit.'],
    ],
    police: [
      ['Hiérarchie', 'Le service de police suit une chaîne de commandement stricte. Chaque grade dispose de prérogatives définies.'],
      ['Usage de la force', "L'usage de la force doit toujours être proportionné à la menace réelle représentée par le suspect."],
      ['Interpellation', "Toute interpellation doit être annoncée clairement avant l'usage de moyens de contrainte."],
      ['Code radio', 'Les communications radio doivent rester professionnelles et respecter les codes en vigueur dans le service.'],
    ],
    gouvernement: [
      ['Rôle des institutions', "Le gouvernement encadre la vie civile, économique et légale de l'ensemble du serveur."],
      ['Élections', 'Les postes à responsabilité peuvent être soumis à des élections organisées périodiquement par le staff.'],
      ['Lois locales', 'Le gouvernement peut proposer des lois locales complémentaires au règlement général du serveur.'],
    ],
    ambulance: [
      ['Prise en charge', 'Tout blessé doit être pris en charge en priorité, indépendamment de son implication dans un conflit antérieur.'],
      ['Secret médical', 'Le personnel médical est tenu de respecter la confidentialité des informations sur les patients.'],
      ['Zone neutre', "Les hôpitaux et véhicules de secours sont des zones neutres où le roleplay hostile est interdit."],
    ],
    illegal: [
      ['Organisation criminelle', "La création d'une organisation illégale doit être validée par le staff avant toute activité."],
      ['Trafic', 'Les activités de trafic doivent rester roleplay et ne jamais reposer sur des exploits techniques.'],
      ['Guerre de gangs', 'Les conflits entre groupes doivent être annoncés et encadrés pour garantir un roleplay équilibré.'],
    ],
  };

  db.rules = [];
  db.categories.forEach((category) => {
    const entries = rulesBySlug[category.slug] || [];
    entries.forEach(([title, content], index) => {
      db.rules.push({
        id: uuidv4(),
        categoryId: category.id,
        title,
        content,
        order: index,
      });
    });
  });

  // --- WIKI : quelques diapos d'exemple ---
  const slideDefs = [
    {
      title: 'Bienvenue sur ACE BLUE',
      text: 'Un serveur FiveM Roleplay premium, pensé pour une expérience immersive et communautaire.',
    },
    {
      title: 'Une économie réaliste',
      text: 'Emplois, entreprises, immobilier : construisez votre vie à votre rythme dans un monde persistant.',
    },
    {
      title: 'Rejoignez la communauté',
      text: "Plus de 1000 joueurs actifs, un staff réactif et des événements réguliers organisés sur le serveur.",
    },
  ];

  db.slides = slideDefs.map((def, index) => ({
    id: uuidv4(),
    order: index,
    title: def.title,
    text: def.text,
    imageUrl: '',
    elements: [
      { id: uuidv4(), type: 'title', x: 8, y: 14, width: 60 },
      { id: uuidv4(), type: 'text', x: 8, y: 36, width: 55 },
    ],
  }));

  // --- SUR NOUS : quelques membres d'exemple ---
  const teamDefs = [
    { name: 'Alex', role: 'Fondateur', bio: 'Créateur et développeur principal du serveur ACE BLUE.' },
    { name: 'Sam', role: 'Responsable Staff', bio: "Supervise l'équipe de modération et les sanctions." },
    { name: 'Lina', role: 'Modératrice', bio: 'Gère les tickets et veille au respect du règlement en jeu.' },
  ];

  db.teamMembers = teamDefs.map((def, index) => ({
    id: uuidv4(),
    order: index,
    name: def.name,
    role: def.role,
    avatarUrl: '',
    bio: def.bio,
    discordUrl: '',
    socialUrl: '',
  }));

  await writeDb(db);
  console.log(
    `Base initialisée : ${db.categories.length} onglets, ${db.rules.length} règlements, ${db.slides.length} diapos WIKI, ${db.teamMembers.length} membres d'équipe.`
  );
}

main().catch((err) => {
  console.error('Erreur lors du seed :', err);
  process.exit(1);
});
