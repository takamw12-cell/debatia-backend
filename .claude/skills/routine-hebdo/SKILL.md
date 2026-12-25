---
name: routine-hebdo
description: Entretien hebdomadaire d'un dépôt — retire le code mort, répare les tests instables et les plantages, remet la documentation à jour, signale les dépendances à risque. À utiliser quand l'utilisateur dit « routine », « entretien », « ménage du code », « code mort », « tests instables », ou depuis une tâche planifiée hebdomadaire.
---

# Routine hebdomadaire

But : rendre le dépôt un peu plus propre chaque semaine, sans rien casser et sans surprise.

## 0. Point de départ

Lance le skill `verify`. Si la vérification échoue avant toute modification, la réparer devient la seule tâche de la semaine.

## 1. Code mort

Cherche fichiers, fonctions, exports, dépendances et variables d'environnement que plus rien n'utilise. Supprime seulement avec une preuve : aucune référence trouvée dans le code, la configuration, les scripts et la documentation. Relance `verify` après chaque suppression.

## 2. Tests et plantages

- Lance la suite cinq fois de suite. Un test qui change de résultat est instable : trouve la cause (ordre, horloge, réseau, état partagé) et corrige-la. Pas de pause ajoutée au hasard, pas de test désactivé.
- Si les journaux de production sont lisibles par un connecteur (hébergeur, mesures d'audience), lis les erreurs de la semaine, en lecture seule, et corrige celles dont la cause est dans le code.

## 3. Documentation

Compare `README`, `CLAUDE.md`, `PRODUCT.md`, `DESIGN.md` et `SECURITY.md` au code réel : commandes, versions, routes, événements, limites. Corrige ce qui a dérivé.

## 4. Dépendances

Liste les paquets périmés ou signalés (`npm outdated`, `npm audit`, ou l'équivalent). Rapporte, ne mets pas à jour sans accord. Dans un dépôt public, n'écris le détail d'une faille ni dans un fichier, ni dans un commit, ni dans une pull request.

## 5. Livrer

- Un commit par sujet, sur une branche de travail. Jamais sur `main`.
- Rapport court : fait, trouvé, à décider par l'utilisateur.
- Rien à faire cette semaine : dis-le en une ligne, sans commit.
