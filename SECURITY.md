# Sécurité

Règles à tenir dans ce dépôt. Il est public : tout ce qui y entre est lisible par tous, pour toujours.

## Secrets

- Aucune clé, aucun jeton, aucun mot de passe dans le code, les commits, les issues ou les pull requests.
- Les secrets vivent dans les variables d'environnement de Railway. `.env` reste hors du dépôt.
- Un secret poussé par erreur est considéré comme volé : on le remplace d'abord, on nettoie ensuite.

## Données

- Le serveur ne garde rien sur disque. Ajouter une base de données ou un stockage est une décision du fondateur, à prendre avant d'écrire le code.
- Les prénoms et les arguments sont des données d'utilisateurs : ils ne sortent pas de la salle et ne partent vers aucun service tiers sans décision explicite.
- Les journaux ne contiennent ni le texte des arguments ni d'adresse IP.

## Entrées

- Tout ce qui vient d'un client est suspect : type forcé, longueur coupée, valeur vérifiée avant usage.
- Toute nouvelle entrée reçoit une limite de taille, inscrite dans `DESIGN.md`.

## Dépendances et déploiement

- Les versions sont figées par `package-lock.json`.
- Une dépendance nouvelle se justifie en une phrase dans le commit.
- `main` part en production. Règle à tenir : on n'y pousse jamais directement, on passe par une pull request, après `npm run verify`. GitHub ne l'impose pas tant que la branche n'est pas protégée.

## Failles

- Le détail d'une faille ne s'écrit ni dans un fichier, ni dans un commit, ni dans une pull request de ce dépôt. Il se traite en session et se corrige dans la foulée.
- Pour en signaler une : contacter le propriétaire du dépôt en privé, pas par une issue publique.
