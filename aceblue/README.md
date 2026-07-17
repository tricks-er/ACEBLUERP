# ACE BLUE Roleplay — Site de règlement, WIKI, équipe, accès staff & statistiques

Site web pour le serveur FiveM **ACE BLUE Roleplay**, avec 4 sections publiques :
- **RÈGLEMENT** — le règlement organisé par onglets (LEXIQUE RP, POLICE, GOUVERNEMENT...) avec recherche.
- **WIKI** — un diaporama stylé pour présenter le serveur (titre, texte, image par lien, mise en page libre).
- **SUR NOUS** — une page présentant les membres de l'équipe (rôle, photo, bio, liens Discord/réseaux).
- **RÈGLEMENT STAFF** — une section à accès restreint : seules les personnes ayant un identifiant valide (donné par l'admin) peuvent la consulter.

Et un espace administrateur protégé par connexion permettant de tout modifier :
- créer / modifier / supprimer / réordonner les **onglets de règlement** et leurs règles,
- créer / modifier / supprimer / réordonner les **diapos du WIKI**, avec positionnement libre par glisser-déposer des blocs titre/texte/image,
- créer / modifier / supprimer / réordonner les **membres de l'équipe**,
- gérer les **identifiants d'accès au règlement staff** (ajout/révocation) et le contenu de ce règlement,
- consulter l'onglet **DATA** : statistiques de fréquentation (clics, visites, temps moyen passé par onglet), avec graphiques en barres, camembert de répartition du temps, et tableau comparatif,
- modifier les textes généraux du site (titre, liens Discord, lien de connexion au serveur...).

Le projet est composé de deux parties :
- `backend/` — API Node.js (Express) qui stocke les données dans un fichier JSON.
- `frontend/` — Site React (Vite + Tailwind) qui affiche le site et l'espace admin.

---

## 1. Prérequis

Vous devez avoir **Node.js** installé sur votre machine (version 18 ou plus récente).
Pour vérifier, ouvrez un terminal et tapez :

```bash
node -v
```

Si la commande n'est pas reconnue, téléchargez Node.js ici : https://nodejs.org (choisissez la version "LTS").

---

## 2. Installation du backend (API)

Ouvrez un terminal dans le dossier `backend/` :

```bash
cd backend
npm install
```

### 2.1 Configurer le compte administrateur

Copiez le fichier d'exemple et modifiez vos identifiants :

```bash
cp .env.example .env
```

Ouvrez le fichier `.env` avec un éditeur de texte et modifiez ces lignes avec **vos vraies informations** :

```
ADMIN_EMAIL=admin@aceblue.fr
ADMIN_PASSWORD=changez-ce-mot-de-passe
JWT_SECRET=change-moi-en-une-longue-chaine-aleatoire-et-secrete
```

⚠️ **Important** :
- `ADMIN_PASSWORD` doit contenir au moins 8 caractères.
- `JWT_SECRET` doit être une longue chaîne de caractères aléatoire (sert à sécuriser les connexions). Vous pouvez en générer une ici : https://1password.com/password-generator ou simplement taper une suite de caractères longue et aléatoire.

Puis créez le compte administrateur :

```bash
npm run init-admin
```

Vous devez voir le message : `Compte administrateur initialisé avec succès.`

### 2.2 (Optionnel) Remplir le site avec un règlement d'exemple

Si vous voulez démarrer avec des onglets et règlements d'exemple déjà en place (comme sur la maquette) :

```bash
node src/scripts/seed.js
```

Vous pourrez ensuite tout modifier, renommer ou supprimer depuis l'espace admin.

### 2.3 Démarrer le serveur backend

```bash
npm start
```

Le serveur tourne maintenant sur `http://localhost:5000`. Laissez ce terminal ouvert.

---

## 3. Installation du frontend (site)

Ouvrez un **second terminal** (laissez le premier ouvert) dans le dossier `frontend/` :

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Le site est maintenant accessible sur `http://localhost:5173`.

---

## 4. Utilisation

- **Page d'accueil** (`http://localhost:5173`) : le règlement public, avec les onglets et la recherche.
- **WIKI** (`/wiki`) : le diaporama de présentation du serveur.
- **Sur nous** (`/sur-nous`) : la présentation de l'équipe.
- **Règlement staff** (`/reglement-staff`) : section à accès restreint (voir ci-dessous).
- **Connexion admin** : cliquez sur le bouton "CONNEXION" en haut à droite, puis connectez-vous avec l'email et le mot de passe définis à l'étape 2.1.
- **Espace admin** (`/admin`) : une fois connecté, la barre de gauche propose plusieurs sections :
  - **Onglets de règlement** : cliquez sur **"NOUVEL ONGLET"** pour créer un onglet, choisir son icône. Cliquez sur un onglet pour voir/gérer ses règlements via **"AJOUTER UN RÈGLEMENT"**.
  - **WIKI** : cliquez sur **"NOUVELLE DIAPO"** pour créer une diapo (titre, texte, image optionnelle par lien). Dans l'éditeur, glissez les blocs pour les repositionner librement sur la diapo, et utilisez +/− pour ajuster leur largeur. **N'oubliez pas de cliquer sur "ENREGISTRER" pour sauvegarder la mise en page.**
  - **SUR NOUS** : cliquez sur **"AJOUTER UN MEMBRE"** pour ajouter quelqu'un à l'équipe (nom, rôle, photo par lien, bio, liens Discord/réseaux).
  - **RÈGLEMENT STAFF** : gérez les identifiants d'accès (ajout/révocation) et le contenu du règlement réservé à l'équipe (voir ci-dessous).
  - **DATA** : consultez les statistiques de fréquentation du site — clics et visites par onglet, temps moyen passé, répartition en camembert, comparaison en barres, et un tableau détaillé. Filtrez par période (24h / 7 jours / 30 jours / tout) et réinitialisez les statistiques si besoin.
  - **RÉGLAGES DU SITE** : changez le nom du site, le texte d'accueil, les liens Discord et serveur.
  - Survolez un élément de liste pour voir apparaître les boutons modifier ✏️, supprimer 🗑️, et les flèches pour réordonner.

Toutes les modifications sont enregistrées immédiatement et visibles aussitôt sur les pages publiques.

### À propos du règlement staff (accès restreint)

Le règlement staff est une section à part, séparée du règlement public, et invisible pour qui n'a pas le bon identifiant :

1. Dans l'admin, section **RÈGLEMENT STAFF**, ajoutez un identifiant (ex : `STAFF2026`) avec une note optionnelle pour vous souvenir à qui il correspond.
2. Donnez cet identifiant à la personne concernée (par message privé, Discord, etc. — pas besoin de créer un compte).
3. Sur le site public, la personne clique sur l'onglet **"RÈGLEMENT STAFF"**, saisit l'identifiant, et accède au contenu.
4. **Si vous révoquez l'identifiant** (bouton 🗑️ dans l'admin), l'accès est coupé **immédiatement** pour cette personne — même si son navigateur avait mémorisé l'identifiant, il sera revérifié auprès du serveur et refusé.

Le contenu du règlement staff (les règles elles-mêmes) se gère exactement comme les autres onglets de règlement, dans la même section.

### À propos des statistiques (onglet DATA)

Chaque fois qu'un visiteur clique sur un onglet (RÈGLEMENT, WIKI, SUR NOUS, RÈGLEMENT STAFF, ou un sous-onglet du règlement), le site enregistre discrètement ce clic ainsi que le temps passé avant de changer d'onglet ou de quitter le site. Ces données sont stockées dans le même fichier `backend/data/db.json` et ne sont jamais partagées en dehors de votre serveur. Aucune information personnelle n'est collectée — uniquement le nom de l'onglet visité et la durée.

---

## 5. Mettre le site en ligne (hébergement)

Pour héberger ce site sur internet (et plus seulement en local sur votre ordinateur), il vous faut :

1. **Héberger le backend** sur un service comme [Railway](https://railway.app), [Render](https://render.com) ou un VPS. Notez l'URL publique de votre API (ex : `https://votre-api.up.railway.app`).
2. **Configurer le frontend** pour qu'il pointe vers cette API : dans `frontend/.env`, remplacez :
   ```
   VITE_API_URL=https://votre-api.up.railway.app/api
   ```
3. **Construire le site** pour la mise en ligne :
   ```bash
   cd frontend
   npm run build
   ```
   Cela crée un dossier `dist/` que vous pouvez héberger sur [Vercel](https://vercel.com), [Netlify](https://netlify.com), ou tout hébergement web statique.
4. Sur le serveur backend, pensez à configurer la variable `CORS_ORIGIN` dans `backend/.env` avec l'URL exacte de votre site final (ex : `https://aceblue.fr`).

N'oubliez pas de relancer `npm run init-admin` sur le serveur de production pour créer votre compte admin avec un mot de passe sécurisé.

### ⚠️ Important : éviter la perte de données après un redéploiement/reset

Sur la plupart des hébergeurs (**Render**, Railway...), le disque du serveur **n'est pas persistant** : à chaque redéploiement, redémarrage ("reset") ou mise à jour du code, un fichier local serait réinitialisé et **toutes les modifications faites depuis l'admin seraient perdues**. Sur le plan **Render Free**, il est en plus impossible d'attacher un disque persistant.

**Solution recommandée : Upstash Redis (gratuit, fonctionne même sur Render Free)**

1. Créez un compte gratuit sur [upstash.com](https://upstash.com) et créez une base **Redis** (choisissez une région proche de votre backend, ex : Europe si votre backend est hébergé en Europe).
2. Sur la page de la base, copiez les valeurs **REST URL** et **REST TOKEN**.
3. Ajoutez-les comme variables d'environnement sur Render (Settings → Environment) :
   ```
   UPSTASH_REDIS_REST_URL=https://xxxxx.upstash.io
   UPSTASH_REDIS_REST_TOKEN=xxxxxxxxxxxxxxxx
   ```
4. Redéployez le service. Le serveur détecte automatiquement ces variables au démarrage (voir les logs : `[store] Stockage : Upstash Redis (persistant)`) et toutes les données sont désormais lues/sauvegardées sur Upstash, qui survit aux redéploiements et redémarrages.

Si ces variables ne sont pas définies, le site continue de fonctionner en local avec le fichier `backend/data/db.json` (pratique pour développer sur votre machine), mais **non persistant en production**.

**Alternative (si vous passez sur un plan Render payant avec disque) :** laissez les variables Upstash vides et configurez plutôt un Disk (Settings → Disks) + une variable `DATA_DIR` pointant vers son Mount Path — voir les commentaires dans `backend/.env.example`.

---

## 6. Structure du projet

```
aceblue/
├── backend/
│   ├── data/db.json          ← toutes les données (onglets, règlements, WIKI, équipe, stats, compte admin)
│   ├── src/
│   │   ├── routes/           ← endpoints API (auth, categories, rules, settings, slides, team, analytics)
│   │   ├── middleware/auth.js ← vérification du token de connexion
│   │   ├── scripts/          ← init-admin, seed (données d'exemple : règlement + WIKI + équipe)
│   │   └── server.js
│   └── .env                  ← vos identifiants admin et clé secrète
└── frontend/
    ├── public/
    │   ├── logo.png          ← logo complet ACE BLUE
    │   └── logo-icon.png     ← icône seule (triangle "A")
    └── src/
        ├── pages/            ← HomePage, WikiPage, AboutPage, LoginPage, AdminDashboard
        ├── components/       ← Header, Hero, SlideCarousel, TeamMemberCard, AdminDataPanel, etc.
        ├── hooks/useTabTracking.js ← envoie les événements de navigation pour l'onglet DATA
        └── context/          ← gestion de l'authentification et des données
```

---

## 7. Questions fréquentes

**J'ai oublié le mot de passe admin, que faire ?**
Modifiez `ADMIN_PASSWORD` dans `backend/.env`, puis relancez `npm run init-admin`.

**Comment ajouter un deuxième compte admin ?**
Le système actuel ne gère qu'un seul compte administrateur. Si vous avez besoin de plusieurs comptes, cela nécessite une évolution du backend — faites-le moi savoir.

**Le site affiche "Impossible de charger le règlement"**
Cela signifie que le backend n'est pas démarré ou n'est pas accessible. Vérifiez que `npm start` tourne bien dans le dossier `backend/` et que `VITE_API_URL` dans `frontend/.env` correspond à la bonne adresse.
