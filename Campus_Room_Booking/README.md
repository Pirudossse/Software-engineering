# Campus du Parc — API de réservation de salles

Ce dossier contient l'application campus. Le TD Healthcare reste dans `Full_DevOps_Lab`.

## Démarrer

Avec Node.js 24, depuis `Campus_Room_Booking` :

```sh
npm ci
cp .env.example .env
```

Renseigner `MONGO_URI` dans le fichier local `.env` avec l'URI Atlas de la base `campus_room_booking`. Lors de la première installation, charger les trois bâtiments de départ, puis lancer le serveur :

```sh
npm run seed:buildings
npm run seed:users
npm run dev
```

Le serveur se connecte à MongoDB avant d'écouter sur `http://localhost:43187`. La variable `PORT` permet de changer de port. L'initialisation ajoute uniquement les noms A, B et C manquants et s'exécute à la demande.

## Buildings

| Méthode | Adresse | Résultat |
| --- | --- | --- |
| GET | `/api/buildings` | 200 et la liste des bâtiments |
| POST | `/api/buildings` | 201 et le bâtiment créé |
| PUT | `/api/buildings/:id` | 200 et le bâtiment modifié |
| DELETE | `/api/buildings/:id` | 204 sans corps de réponse |

Sur une base neuve, la commande d'initialisation crée les bâtiments A (id 1), B (id 2) et C (id 3).

Exemple de corps JSON pour un POST ou PUT :

```json
{ "name": "D" }
```

Le nom est obligatoire, doit être une chaîne non vide et est enregistré en majuscules sans espaces aux extrémités. Un nom absent ou invalide renvoie 400 ; un nom existant renvoie 409, même avec une casse différente. Le serveur attribue l'identifiant et impose `Campus du Parc` comme campus.

PUT modifie le nom et conserve l'identifiant et le campus. PUT et DELETE renvoient 404 si le bâtiment n'existe pas. DELETE ne demande aucun corps JSON. Les validations 400 et 409 s'appliquent aussi à PUT.

MongoDB conserve les ajouts, modifications et suppressions après un redémarrage. Les identifiants sont attribués par un compteur atomique et ne sont pas réutilisés après suppression.

## Users

| Méthode | Adresse | Résultat |
| --- | --- | --- |
| GET | `/api/users` | 200 et la liste des utilisateurs |
| GET | `/api/users?role=teacher` | 200 et les seuls utilisateurs de ce rôle ; 400 si le rôle est inconnu |
| GET | `/api/users/:id` | 200 et l'utilisateur, 404 s'il n'existe pas |
| POST | `/api/users` | 201 et l'utilisateur créé |
| PUT | `/api/users/:id` | 200 et l'utilisateur modifié |
| DELETE | `/api/users/:id` | 204 sans corps de réponse |

Sur une base neuve, `npm run seed:users` crée Alice Martin (id 1, `student`) et Bruno Leroy (id 2, `teacher`).

Exemple de corps JSON pour un POST :

```json
{ "name": "Clara Dupont", "email": "clara.dupont@campus.fr", "role": "student" }
```

`name`, `email` et `role` sont obligatoires ; le rôle vaut `student`, `teacher` ou `admin`. Le nom est enregistré sans espaces aux extrémités et l'email en minuscules. Un champ absent ou invalide renvoie 400 ; un email déjà utilisé renvoie 409, même avec une casse différente. Le serveur attribue l'identifiant.

PUT modifie seulement les champs envoyés et conserve l'identifiant. PUT et DELETE renvoient 404 si l'utilisateur n'existe pas ; les validations 400 et 409 s'appliquent aussi à PUT. Comme pour Buildings, les identifiants viennent d'un compteur atomique et ne sont pas réutilisés.

## Organisation et intégration avec Rooms

- `src/app.js` configure Express et charge automatiquement les fichiers `src/routes/*.route.js`, dont Rooms et Buildings.
- `src/index.js` lance le serveur.
- `src/db/mongo.js` ouvre la connexion Mongoose.
- `src/models/building.model.js` définit le schéma, un middleware qui normalise le nom et le filtre de requête `byCampus`.
- `src/controllers/building.controller.js` exécute les opérations Mongoose et prépare les réponses HTTP.
- `src/routes/buildings.route.js` associe les méthodes et chemins HTTP aux contrôleurs.
- `src/models/user.model.js` définit le schéma Users, un middleware qui normalise le nom et l'email et le filtre de requête `byRole`.
- `src/controllers/user.controller.js` exécute les opérations Mongoose sur les utilisateurs et prépare les réponses HTTP.
- `src/routes/users.route.js` associe les routes `/api/users` aux contrôleurs.
- `src/utils/userValidation.js` contient les règles de validation des utilisateurs.

Rooms utilise actuellement le champ texte `building`. Lors de la migration de Rooms, le modèle `Building` pourra servir à vérifier un futur `buildingId`.

## Tests

```sh
npm run lint
npm test -- --coverage
```

Le test unitaire `test/unit/buildingValidation.test.js` vérifie les noms sans connexion. `test/buildings.test.js` utilise Supertest et un serveur MongoDB temporaire isolé. Le premier lancement peut télécharger le binaire MongoDB. Les tests fonctionnent sans identifiants Atlas. De la même façon, `test/unit/userValidation.test.js` vérifie les règles des utilisateurs et `test/users.test.js` couvre les routes Users avec Supertest et un MongoDB temporaire.

## Rooms et Bookings

Les routes `/api/rooms` et `/api/bookings` proposent GET et POST. Les routes avec `/:id` proposent GET, PUT et DELETE. Les deux API enregistrent leurs données dans MongoDB.

- Rooms conserve les champs `id`, `name`, `building`, `capacity`, `equipment` et `available`. Lancer `npm run seed:rooms` pour retrouver A101 et B201 dans une base de démonstration.
- Bookings conserve les champs `id`, `userId`, `roomId`, `startTime` et `endTime`. Un créneau qui chevauche une réservation de la même salle renvoie 409. Deux réservations consécutives sont acceptées. La vérification et l'écriture se font dans une transaction MongoDB.
- Les tests Rooms et Bookings utilisent des bases temporaires. Bookings utilise un replica set temporaire pour tester les transactions.

## Postman

Importer `postman/Buildings.postman_collection.json` dans Postman. La variable de collection `baseUrl` vaut `http://localhost:43187`.

Exécuter la collection dans l'ordre : GET, POST valide, POST sans nom, POST en doublon, PUT, DELETE, puis DELETE du même identifiant (404). Le POST utilise un nom unique et mémorise l'identifiant créé. PUT modifie ce bâtiment de test et DELETE le supprime ; les bâtiments initiaux sont conservés.

## CI

Le workflow `.github/workflows/campus-ci.yml` installe les dépendances, lance le lint et les tests avec couverture, puis publie le rapport. Le seuil est de 80 % pour les lignes, instructions, fonctions et branches. Le workflow historique du TD reste indépendant.
