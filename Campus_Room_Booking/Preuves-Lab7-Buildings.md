# Lab 7 — Buildings du Campus du Parc

**Ticket SCRUM-18 · Vérification du 1er décembre 2026**

Les routes GET, POST, PUT et DELETE de Buildings utilisent MongoDB Atlas via Mongoose. Le modèle normalise le nom et filtre les requêtes par campus. Les contrôleurs gèrent les opérations et les statuts HTTP. Les ajouts, modifications et suppressions sont persistants.

## Démarrage et vérification HTTP

Le projet a été vérifié sur le commit de fusion `821d29b`. Sortie du démarrage avec la configuration Atlas locale, puis réponses de l’API.

```text
Connected to MongoDB: campus_room_booking
[server] listening on http://localhost:43187
GET /health -> 200 {"status":"ok"}
GET /api/buildings -> 200 [{"id":1,"name":"A","campus":"Campus du Parc"},{"id":2,"name":"B","campus":"Campus du Parc"},{"id":3,"name":"C","campus":"Campus du Parc"}]
```

## Documents vérifiés avec mongosh

Lecture de la collection `buildings` dans Atlas.

```text
Base : campus_room_booking
Collections : buildingcounters, buildings
[
  {
    id: 1,
    name: 'A',
    campus: 'Campus du Parc'
  },
  {
    id: 2,
    name: 'B',
    campus: 'Campus du Parc'
  },
  {
    id: 3,
    name: 'C',
    campus: 'Campus du Parc'
  }
]
```

## Tests

`npm run lint` a réussi. Le test unitaire vérifie les noms sans base de données. Les tests d’intégration couvrent les routes Buildings via Supertest et un serveur MongoDB temporaire. Sortie de `npm test -- --coverage` :

```text
 Test Files  8 passed (8)
      Tests  83 passed (83)
Statements   : 97.82% ( 225/230 )
Branches     : 93.38% ( 127/136 )
Functions    : 100% ( 48/48 )
Lines        : 98.09% ( 206/210 )
```

La collection Postman a aussi été vérifiée sur un MongoDB temporaire avec **7 requêtes, 14 assertions et 0 échec**.

## GitHub

- [PR #42 — SCRUM-18, fusionnée](https://github.com/Pirudossse/Software-engineering/pull/42)
- [Campus CI sur main — succès](https://github.com/Pirudossse/Software-engineering/actions/runs/46640609259)
- [CI sur main — succès](https://github.com/Pirudossse/Software-engineering/actions/runs/46640609270)

## Refaire la démo

Depuis `Campus_Room_Booking`, avec le fichier local `.env` configuré, lancer `npm run dev`, puis ouvrir `http://localhost:43187/api/buildings`. Les bâtiments A, B et C sont déjà enregistrés dans Atlas.
