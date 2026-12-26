# DebatIA — serveur

Serveur de débat vocal à plusieurs (Node.js, Express, Socket.io), déployé sur Railway depuis `main`. Projet rattaché à TRED YES AGORA.

## À lire avant d'agir

- `.claude/rules/methode-de-travail.md` : la méthode de travail en douze pratiques (chargée d'office).
- `PRODUCT.md` : ce que le produit fait, ce qui est simulé, le vocabulaire.
- `DESIGN.md` : ton des messages, événements, formats, limites.
- `SECURITY.md` : ce qui est interdit dans ce dépôt public.

## Commandes

| Geste | Commande |
|---|---|
| Installer | `npm install` |
| Lancer | `npm start` (port 3000, ou `PORT`) |
| Vérifier | `npm run verify` |

## Vérification

`npm run verify` démarre le vrai serveur sur un port libre et joue une partie complète avec de vrais clients Socket.io : 22 contrôles, une ligne OK ou ÉCHEC chacun, code de sortie 0 si tout passe. À lancer avant tout commit. Tout nouveau comportement y ajoute son contrôle. GitHub la relance sur chaque pull request et sur `main` (`.github/workflows/verify.yml`).

## Chiffres à tenir

- `/health` répond en moins de 200 ms (médiane sur 20 appels, mesurée par `npm run verify`).

## Git

- Push libre sur les branches de travail `claude/*`.
- `main` : jamais de push direct, toujours une pull request, fusionnée par le propriétaire.
- Jamais de push forcé sans son accord.

## Langue

Réponses, messages de commit et commentaires en français.
