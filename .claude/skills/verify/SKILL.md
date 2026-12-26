---
name: verify
description: Vérifie soi-même que le travail marche avant de dire « fini » — lance l'application, l'utilise comme un vrai utilisateur (requêtes, clics, parcours complets) et rapporte OK ou ÉCHEC avec preuves. À utiliser après toute modification de code, avant un commit, un push ou une pull request, et quand l'utilisateur dit « vérifie », « teste », « ça marche ? », « verify ».
---

# Verify — vérifier son propre travail

Lire le code ne prouve rien. Ce skill fait tourner ce qui vient d'être changé et le regarde fonctionner.

## 1. Lancer la vérification du projet

Cherche la commande prévue, dans cet ordre, et lance la première trouvée :

1. la section « Vérification » de `CLAUDE.md` ;
2. un script `verify`, puis `test`, dans `package.json` (ou `Makefile`, `pyproject.toml`, `composer.json`…) ;
3. le dossier de tests du projet (`pytest`, `go test ./...`, `cargo test`…).

S'il n'existe rien, écris un script de vérification de bout en bout pour le projet (voir étape 5) et dis-le.

## 2. Utiliser pour de vrai ce qui a changé

La suite de tests ne couvre pas forcément le changement du jour. Selon le projet :

| Projet | Geste |
|---|---|
| Serveur, API | Démarre-le sur un port libre, appelle les routes touchées, lis les réponses |
| Temps réel (WebSocket, Socket.io) | Connecte de vrais clients et joue l'échange complet |
| Site ou application web | Ouvre un navigateur (Playwright), clique le parcours, fais une capture d'écran |
| Ligne de commande | Lance la commande avec de vrais arguments |
| Bibliothèque | Écris un petit programme qui l'appelle |

## 3. Chercher la casse

Essaie au moins : l'entrée vide, l'entrée trop longue, le doublon, l'action faite deux fois, l'ordre inattendu.

## 4. Mesurer s'il y a un chiffre

Si la tâche ou `CLAUDE.md` fixe un objectif chiffré (temps de réponse, taille, taux), mesure avant et après et donne les deux valeurs.

## 5. Réparer, compléter, recommencer

- Un contrôle échoue : corrige la cause, relance tout. Trois tours au plus, puis rapporte l'état réel.
- Le changement ajoute un comportement que le script ne contrôle pas : ajoute le contrôle au script.
- Ne désactive, ne saute et n'affaiblis jamais un contrôle pour obtenir du vert.

## 6. Rapporter

Un tableau court : contrôle, résultat, preuve (sortie de commande, valeur mesurée, capture). Ajoute ce qui n'a pas pu être vérifié et pourquoi. Sans vérification lancée, ne dis pas « fini ».
