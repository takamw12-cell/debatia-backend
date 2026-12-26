---
name: init-principes
description: Crée ou met à jour PRODUCT.md, DESIGN.md et SECURITY.md à la racine d'un projet, pour que Claude sache comment y travailler. À utiliser quand ces fichiers manquent, au démarrage d'un projet, ou quand l'utilisateur dit « écris mes principes », « PRODUCT.md », « DESIGN.md », « SECURITY.md ».
---

# Écrire les principes d'un projet

Trois fichiers courts à la racine du dépôt. Chacun tient en moins de soixante lignes et ne dit que ce qui est vrai aujourd'hui.

| Fichier | Répond à | Contenu |
|---|---|---|
| `PRODUCT.md` | Pour qui, pour quoi | Le produit en une phrase, le public, ce qu'il fait, ce qu'il ne fait pas, le vocabulaire |
| `DESIGN.md` | À quoi ça ressemble | Ton des textes, conventions de nommage, formats, limites ; pour une interface : couleurs, composants, espacements |
| `SECURITY.md` | Ce qui est interdit | Secrets, données personnelles, accès, entrées, dépendances |

## Méthode

1. Lis le code, la configuration et la documentation existante. Tire-en tout ce qui peut l'être.
2. Ce que le code ne dit pas (public visé, modèle économique, priorités) : pose trois questions au plus, avec des choix. Sans réponse, range le point sous « À trancher », n'invente rien.
3. Écris des règles applicables. « Une clé ne va jamais dans le code » se vérifie ; « la sécurité est importante » ne sert à rien.
4. Dans un dépôt public, `SECURITY.md` contient des règles, jamais la liste des failles trouvées.
5. Cite les trois fichiers dans `CLAUDE.md` pour qu'ils soient lus à chaque session.
