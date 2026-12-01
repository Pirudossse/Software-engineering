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

## Organisation et intégration avec Rooms

- `src/app.js` configure Express et charge automatiquement les fichiers `src/routes/*.route.js`, dont Rooms et Buildings.
- `src/index.js` lance le serveur.
- `src/db/mongo.js` ouvre la connexion Mongoose.
- `src/models/building.model.js` définit le schéma, un middleware qui normalise le nom et le filtre de requête `byCampus`.
- `src/controllers/building.controller.js` exécute les opérations Mongoose et prépare les réponses HTTP.
- `src/routes/buildings.route.js` associe les méthodes et chemins HTTP aux contrôleurs.

Rooms utilise actuellement le champ texte `building`. Lors de la migration de Rooms, le modèle `Building` pourra servir à vérifier un futur `buildingId`.

## Tests

```sh
npm run lint
npm test -- --coverage
```

Le test unitaire `test/unit/buildingValidation.test.js` vérifie les noms sans connexion. `test/buildings.test.js` utilise Supertest et un serveur MongoDB temporaire isolé. Le premier lancement peut télécharger le binaire MongoDB. Les tests fonctionnent sans identifiants Atlas.

## Postman

Importer `postman/Buildings.postman_collection.json` dans Postman. La variable de collection `baseUrl` vaut `http://localhost:43187`.

Exécuter la collection dans l'ordre : GET, POST valide, POST sans nom, POST en doublon, PUT, DELETE, puis DELETE du même identifiant (404). Le POST utilise un nom unique et mémorise l'identifiant créé. PUT modifie ce bâtiment de test et DELETE le supprime ; les bâtiments initiaux sont conservés.

## CI

Le workflow `.github/workflows/campus-ci.yml` installe les dépendances, lance le lint et les tests avec couverture, puis publie le rapport. Le seuil est de 80 % pour les lignes, instructions, fonctions et branches. Le workflow historique du TD reste indépendant.
