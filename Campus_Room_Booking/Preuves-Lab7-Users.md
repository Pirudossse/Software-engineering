# Lab 7 - Users du Campus du Parc

**Ticket SCRUM-17 · Vérification du 2 décembre 2026**

Les routes GET, POST, PUT et DELETE de Users utilisent MongoDB Atlas via Mongoose. Le modèle normalise le nom et l'email, garantit l'unicité de l'email et filtre les requêtes par rôle. Les contrôleurs gèrent les opérations et les statuts HTTP. Les ajouts, modifications et suppressions sont persistants.

## Démarrage et vérification HTTP

Le projet a été vérifié sur le commit de fusion `456c851`. Les deux utilisateurs de départ ont été chargés avec `npm run seed:users`. Sortie du démarrage avec la configuration Atlas locale, puis réponses de l'API.

```text
Connected to MongoDB: campus_room_booking
[server] listening on http://localhost:43187
GET /health -> 200 {"status":"ok"}
GET /api/users -> 200 [{"id":1,"name":"Alice Martin","email":"alice.martin@campus.fr","role":"student"},{"id":2,"name":"Bruno Leroy","email":"bruno.leroy@campus.fr","role":"teacher"}]
GET /api/users?role=teacher -> 200 [{"id":2,"name":"Bruno Leroy","email":"bruno.leroy@campus.fr","role":"teacher"}]
GET /api/users/1 -> 200 {"id":1,"name":"Alice Martin","email":"alice.martin@campus.fr","role":"student"}
POST /api/users -> 201 {"id":3,"name":"Test Lab7","email":"test.lab7@campus.fr","role":"student"}
POST /api/users (même email en majuscules) -> 409 {"error":"Email already in use"}
PUT /api/users/3 -> 200 {"id":3,"name":"Test Lab7","email":"test.lab7@campus.fr","role":"teacher"}
DELETE /api/users/3 -> 204
GET /api/users/3 -> 404 {"error":"User not found"}
```

L'utilisateur de test a été supprimé à la fin : la base ne contient plus qu'Alice Martin et Bruno Leroy.

## Documents vérifiés dans Atlas

Lecture directe de la base après les requêtes ci-dessus.

```text
Base : campus_room_booking
Collections : buildingcounters, buildings, usercounters, users
users.countDocuments() : 2
[
  {
    id: 1,
    name: 'Alice Martin',
    email: 'alice.martin@campus.fr',
    role: 'student'
  },
  {
    id: 2,
    name: 'Bruno Leroy',
    email: 'bruno.leroy@campus.fr',
    role: 'teacher'
  }
]
Index users : _id, id (unique), email (unique)
Compteur : { _id: 'user', value: 4 }
```

Le compteur vaut 4 : l'identifiant 3 a servi à l'utilisateur de test, puis la tentative en doublon a consommé le 4. Les identifiants ne sont jamais réutilisés ; le prochain utilisateur recevra l'identifiant 5.

## Tests

`npm run lint` a réussi. Le test unitaire `test/unit/userValidation.test.js` vérifie les règles de validation sans base de données. Les tests d'intégration `test/users.test.js` couvrent les routes Users via Supertest et un serveur MongoDB temporaire. Sortie de `npm test -- --coverage` pour tout le projet :

```text
 Test Files  9 passed (9)
      Tests  129 passed (129)
Statements   : 97.2% ( 243/250 )
Branches     : 91.55% ( 141/154 )
Functions    : 100% ( 49/49 )
Lines        : 97.34% ( 220/226 )
```

## GitHub

- [PR #43 - SCRUM-17, fusionnée](https://github.com/Pirudossse/Software-engineering/pull/43)
- [Campus CI sur main - succès](https://github.com/Pirudossse/Software-engineering/actions/runs/46902388339)
- [CI sur main - succès](https://github.com/Pirudossse/Software-engineering/actions/runs/46902388358)

## Refaire la démo

Depuis `Campus_Room_Booking/backend`, avec le fichier local `.env` configuré, lancer `npm run dev`, puis ouvrir `http://localhost:43187/api/users` ou `http://localhost:43187/api/users?role=teacher`. Alice Martin et Bruno Leroy sont déjà enregistrés dans Atlas.
