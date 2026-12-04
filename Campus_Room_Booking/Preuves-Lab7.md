# Lab 7 - Preuves et démonstration du Campus du Parc

Vérifications effectuées le 2 décembre 2026 à partir de `main` au commit `21b3ddd`. Les quatre API utilisent MongoDB Atlas.

## Rejouer la démo

Depuis le dossier `Campus_Room_Booking/backend`, avec Node.js 24 et un fichier `.env` local qui pointe vers la base Atlas du groupe, exécuter :

```bash
npm ci
node --env-file-if-exists=../.env --env-file-if-exists=.env scripts/demo-lab7.js
```

La commande démarre l'API sur un port local libre. Elle affiche les bâtiments et les salles de démonstration et vérifie que les quatre routes de liste répondent. Elle crée ensuite une salle temporaire, la modifie, réserve un créneau, vérifie le refus d'une deuxième réservation sur le même créneau, puis retire la réservation et la salle de test.

Si vous utilisez une base de démonstration vide, lancez d'abord `npm run seed:buildings` et `npm run seed:rooms`.

## Démo exécutée sur Atlas

```text
Connected to MongoDB: campus_room_booking
Serveur de démonstration disponible sur http://127.0.0.1:60719
GET /health -> 200
GET /api/buildings -> 200
Bâtiments Atlas : A, B, C
GET /api/rooms -> 200
Salles Atlas : A101, B201
GET /api/users -> 200
Nombre d’utilisateurs retournés : 2
GET /api/bookings -> 200
POST /api/rooms -> 201
PUT /api/rooms/4 -> 200
POST /api/bookings -> 201
POST /api/bookings -> 409
Chevauchement refusé : Room already booked for this time
DELETE /api/bookings/2 -> 204
DELETE /api/rooms/4 -> 204
Salle et réservation de démonstration retirées d’Atlas.
```

Le statut `409` est attendu. La première réservation occupe déjà le créneau de cette salle.

## Contrôle dans mongosh après la démo

```text
Base : campus_room_booking
Collections : bookings, buildings, rooms, users
Bâtiments : A, B, C
Salles : A101, B201
Utilisateurs : 2
Réservations : 0
```

## Tests et intégration continue

Le lint et les tests unitaires et d'intégration ont réussi. Extrait de `npm test -- --coverage` :

```text
 Test Files  10 passed (10)
      Tests  134 passed (134)
Statements   : 97.35% ( 294/302 )
Branches     : 90.05% ( 163/181 )
Functions    : 100% ( 71/71 )
Lines        : 97.72% ( 258/264 )
```

- [Campus CI sur main - réussi](https://github.com/Pirudossse/Software-engineering/actions/runs/46904681584)
- [CI sur main - réussie](https://github.com/Pirudossse/Software-engineering/actions/runs/46904681484)
- [Buildings - SCRUM-18, PR #42](https://github.com/Pirudossse/Software-engineering/pull/42)
- [Users - SCRUM-17, PR #43](https://github.com/Pirudossse/Software-engineering/pull/43) et [preuves Users](Preuves-Lab7-Users.md)
- [Rooms et Bookings - SCRUM-16 et SCRUM-19, PR #45](https://github.com/Pirudossse/Software-engineering/pull/45)
