# Règles de relecture

Lu par `/code-review`, en plus de CLAUDE.md. Entre crochets, la sévérité à donner.

## Du code qui a l'air écrit à la main

- [Important] Un commentaire qui répète ce que fait le code. Un commentaire n'explique qu'un « pourquoi » qui ne se voit pas.
- [Important] Des noms vagues (`data`, `item`, `utils`, `handleClick2`, `temp`) ou une abstraction créée pour un seul usage.
- [Moyen] Du code mort, un `console.log` oublié, un fichier ou une dépendance ajoutés sans servir.
- [Moyen] Une gestion d'erreur de façade : un `catch` qui avale l'erreur, une valeur par défaut qui cache un bug.

## Design

- [Important] Les choix par défaut qui font « généré » : dégradés violets, emojis dans l'interface, cartes toutes identiques, ombres et arrondis partout, textes creux (« Bienvenue sur notre site », « Découvrez nos services »).
- [Moyen] Une couleur, une taille ou un espacement écrits en dur alors qu'une variable existe.

## Accessibilité

- [Important] Un élément cliquable qui n'est ni un bouton ni un lien, une image utile sans `alt`, un champ sans libellé, un focus invisible.

## Sécurité

- [Important] Un secret, une clé ou un mot de passe dans le code ou dans un fichier commité.
- [Important] Une donnée venue de l'utilisateur ou d'une API insérée dans le HTML (`innerHTML`, `set:html`, `dangerouslySetInnerHTML`) ou dans une requête sans échappement.

## Propre à ce projet

- [Moyen] Un fichier ajouté ou renommé sans être mis à jour dans la liste du service worker (`sw.js`), ce qui casse l'appli hors ligne.

## À ne pas relire

`icons/`.
