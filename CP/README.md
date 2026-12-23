# Chiffrement des valeurs

La page utilise Cryptr pour chiffrer les valeurs hors navigateur. La clé n'est pas enregistrée dans le dépôt. Le navigateur déchiffre chaque valeur avec Web Crypto, au moment où elle est demandée.

## Préparer les données chiffrées

1. Installer Node.js (version 18 ou ultérieure).
2. Dans un terminal, ouvrir ce dossier (`CP`), puis lancer `npm install`.
3. Lancer `npm run encrypt`. Saisir une clé longue et difficile à deviner deux fois; la saisie est masquée.
4. Le script crée `card.encrypted.json` sans écraser un fichier existant. Les valeurs sont normalisées sur quatre chiffres en ajoutant des zéros devant si nécessaire.
5. Vérifier la page sur HTTPS ou depuis `localhost`, puis publier `card.encrypted.json`.

`card.json` est le fichier source en clair utilisé par le script. Ne le publiez pas : retirez-le du dépôt après avoir vérifié que le fichier chiffré fonctionne. Ne supprimez pas votre seule copie de sauvegarde avant d'avoir vérifié le résultat et conservé la clé.

Le chiffrement côté navigateur protège les valeurs contre une lecture immédiate du fichier publié, mais toute personne disposant du fichier chiffré peut essayer des clés. Utilisez une clé forte. Si les valeurs ont déjà été publiées, leur chiffrement ne retire pas les anciennes copies ni l'historique Git.
