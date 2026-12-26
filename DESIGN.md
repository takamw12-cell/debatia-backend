# Design

Ce dépôt n'a pas d'écran. Son design, c'est ce que le client reçoit : des événements, des formats et des phrases.

## Ton des messages

- Français, tutoiement, phrases courtes qui se lisent d'un coup d'œil sur un téléphone.
- Registre de l'arène et du mythe : « entre dans l'arène », « invoque l'arbitrage des Dieux », « relève le gant ».
- Une erreur dit ce qui manque et comment réussir : « Nom de salle et prénom : 2 caractères minimum. »
- Pas de jargon technique dans un message destiné à un orateur.

## Événements Socket.io

- Noms en anglais, minuscules, avec tiret : `join-room`, `submit-audio`, `new-argument`.
- Le texte montré aux orateurs est dans le champ `message`, en français.
- Un refus part vers le seul demandeur (`join-error`). Un fait de jeu part vers toute la salle.

| Reçu du client | Émis par le serveur |
|---|---|
| `join-room` `{ roomId, playerName }` | `join-success`, `room-update`, `history`, `defi-divin`, ou `join-error` |
| `submit-audio` `{ text?, durationMs? }` | `new-argument`, parfois `combo-divin` et `verdict` |
| `defi-divin` | `defi-divin` |
| `joker-activated` | `joker-activated`, puis `verdict` |
| `request-verdict` | `verdict` |
| `leave-room` | `room-update` |

## Routes HTTP

`GET /` (état du service), `GET /health` (sonde de Railway), `GET /rooms/:roomId` (orateurs et nombre d'arguments). Réponses en JSON ; une erreur porte un champ `error`.

## Limites

| Élément | Limite |
|---|---|
| Nom de salle | 2 à 24 caractères, mis en minuscules |
| Prénom | 2 à 18 caractères, unique dans la salle |
| Texte d'un argument | 600 caractères |
| Orateurs par salle | 2 pour débattre, 10 au plus |
| Arguments gardés par salle | 100 |

## Code

- Identifiants et commentaires en français, comme le reste de `server.js`.
- Changer un événement, un format ou une limite, c'est changer ce tableau et `scripts/verify.js` dans le même commit.
