# Le bingo de Jean Mich Mich 🎄

Application de bingo de Noël pour PC, sur deux écrans :

- **le pupitre** (sur le portable) : un pad de 90 numéros, le dernier numéro tiré, « annuler le dernier » et « nouvelle partie » ;
- **l'affichage public** (sur l'autre écran) : la grosse boule avec le numéro tiré, les 5 précédents et la grille 1–90. Il prend la **moitié gauche ou droite** de l'écran, ou tout l'écran.

Il existe en **deux versions** : **90 numéros** et **75 numéros**. Ce sont deux applications séparées, chacune avec sa propre sauvegarde : jouer avec l'une ne touche jamais à l'autre.

Style « dessin » de Noël, grelots à chaque tirage, et la partie est sauvegardée en continu : en cas de plantage, on reprend où on en était.

## Installer et lancer (Mac ou Windows)

1. Installer [Node.js](https://nodejs.org) (version LTS).
2. Télécharger ce dépôt (bouton vert **Code › Download ZIP**, puis décompresser), ou `git clone`.
3. Dans le dossier, ouvrir un terminal et taper :

   ```
   npm install
   npm start
   ```

   Pour la version 75 numéros : `npm run start:75`.

`npm install` télécharge aussi les polices, pour que tout marche même sans Internet le soir même.

### Créer l'application

```
npm run dist
```

Ça fabrique l'application pour l'ordinateur sur lequel tu es, dans le dossier `dist/`.
Pour la version 75 numéros : `npm run dist:75` (résultat dans `dist-75/`, fichiers nommés `…-75-…`).

**Sur Mac :** `Bingo-Jean-Mich-Mich.dmg`. Ouvre-le et glisse l'app dans Applications.
Au premier lancement, macOS dit qu'il ne peut pas vérifier le développeur (l'app n'est pas signée chez Apple) :
fais **clic droit › Ouvrir › Ouvrir**, ou va dans **Réglages système › Confidentialité et sécurité › Ouvrir quand même**.
Ensuite elle s'ouvre normalement.

**Sur Windows :** `Bingo-Jean-Mich-Mich-portable.exe` (se lance directement) et un installateur classique.
Si Windows affiche « Windows a protégé votre ordinateur » : **Informations complémentaires › Exécuter quand même**.

### Télécharger le `.exe` sans PC

À chaque mise à jour, GitHub fabrique tout seul la version Windows (environ 5 minutes).
Elle se télécharge sur la page **Releases** du dépôt, version « Dernière version » :

| Fichier | Version |
|---|---|
| `Bingo-Jean-Mich-Mich-portable.exe` | 90 numéros, sans installation |
| `Bingo-Jean-Mich-Mich-installation.exe` | 90 numéros, installateur |
| `Bingo-Jean-Mich-Mich-75-portable.exe` | 75 numéros, sans installation |
| `Bingo-Jean-Mich-Mich-75-installation.exe` | 75 numéros, installateur |

## Pendant la soirée

1. Brancher le deuxième écran (ou le projecteur) **avant** de lancer l'application.
2. Le pupitre s'ouvre sur le portable, l'affichage se place tout seul sur l'autre écran.
3. Cliquer sur un numéro pour le marquer. Re-cliquer dessus l'enlève (en cas d'erreur).

| Raccourci | Effet |
|---|---|
| `4` `2` | marque le 42 (deux chiffres = validé tout seul) |
| `7` puis `Entrée` | marque le 7 |
| `Retour arrière` | corrige la saisie |
| `Ctrl` + `Z` (`Cmd` + `Z` sur Mac) | annule le dernier numéro |

Réglages dans le pupitre :

- **Gauche / Droite / Plein** : place de l'affichage sur l'écran public ;
- **Changer d'écran** : s'il y a plus de deux écrans ;
- **Rouvrir** : si la fenêtre d'affichage a été fermée ;
- **Grelots** : coupe ou remet le son.

La partie est enregistrée dans `partie.json`, dans le dossier de données de l’app (Mac : `~/Library/Application Support/bingo-jean-mich-mich/`, Windows : `%APPDATA%\bingo-jean-mich-mich\`).

## Tester sans rien installer

Ouvrir `src/renderer/control.html` et `src/renderer/display.html` dans Chrome ou Edge (deux onglets) : ils se synchronisent entre eux. Ajouter `?max=75` à la fin de l'adresse des deux onglets pour la version 75. Pratique pour voir le rendu, mais pour la soirée, utilisez l'application.

## Pour les développeurs

- `src/state.js` : la logique de la partie (sans dépendance), testée par `npm test` ;
- `src/main.js` : les deux fenêtres Electron, le placement sur les écrans, la sauvegarde ;
- `src/preload.js` : le pont entre les fenêtres et le processus principal ;
- `src/renderer/` : les deux écrans (HTML/CSS/JS sans framework).
