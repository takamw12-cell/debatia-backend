# Produit

DebatIA est une arène de débat vocal à plusieurs : des orateurs entrent dans une salle, prennent la parole à tour de rôle, et un arbitre rend un verdict. Ce dépôt en est le serveur.

## Ce que le serveur fait aujourd'hui

- Des salles ouvertes par leur simple nom, de 2 à 10 orateurs. Une salle vide disparaît.
- Chaque prise de parole devient un argument diffusé à toute la salle.
- Trois arguments de suite du même orateur : **Combo Divin**.
- Un verdict tombe tous les 6 arguments, à la demande, ou par le joker (**Appel aux Dieux**, une fois par connexion).
- Un orateur peut lancer un **Défi Divin** à la salle.
- Un nouvel arrivant reçoit les 30 derniers arguments.

## Ce qui est simulé

- La transcription : sans texte fourni, le serveur tire une phrase toute faite.
- Le verdict : il compte les arguments par orateur, il ne juge pas le fond.

Ces deux points attendent un vrai modèle. Toute réponse sur « l'IA de DebatIA » doit le dire.

## Ce que le serveur ne fait pas

- Pas de compte, pas de mot de passe, pas de base de données : tout vit en mémoire et s'efface au redémarrage.
- Pas de traitement audio : il reçoit du texte et une durée.

## Vocabulaire

| Mot | Sens |
|---|---|
| Arène, salle | Un débat en cours |
| Orateur | Un joueur |
| Argument | Une prise de parole |
| Verdict | Le classement rendu par l'arbitre |
| Défi Divin, Combo Divin, Appel aux Dieux | Les trois temps forts du jeu |

## À trancher

- Le public visé (étudiants, clubs de débat, grand public).
- Le modèle qui remplacera la transcription et le verdict simulés.
- La conservation ou non des débats après la partie.
