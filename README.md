# Le bingo de Jean Mich Mich 🎄

Application de bingo de Noël pour PC, sur deux écrans :

- **le pupitre** (sur le portable) : un pad de 90 numéros, le dernier numéro tiré, « annuler le dernier » et « nouvelle partie » ;
- **l'affichage public** (sur l'autre écran) : la grosse boule avec le numéro tiré, les 5 précédents et la grille 1–90. Il prend la **moitié gauche ou droite** de l'écran, ou tout l'écran.

Style « dessin » de Noël, grelots à chaque tirage, et la partie est sauvegardée en continu : en cas de plantage, on reprend où on en était.

## Installer et lancer (Windows)

1. Installer [Node.js](https://nodejs.org) (version LTS).
2. Télécharger ce dépôt (bouton vert **Code › Download ZIP**, puis décompresser), ou `git clone`.
3. Dans le dossier, ouvrir un terminal et taper :

   ```
   npm install
   npm start
   ```

`npm install` télécharge aussi les polices, pour que tout marche même sans Internet le soir même.

### Créer un vrai `.exe`

```
npm run dist
```

Le dossier `dist/` contient ensuite :

- `Bingo-Jean-Mich-Mich-portable.exe` : se lance directement, rien à installer ;
- un installateur classique.

## Pendant la soirée

1. Brancher le deuxième écran (ou le projecteur) **avant** de lancer l'application.
2. Le pupitre s'ouvre sur le portable, l'affichage se place tout seul sur l'autre écran.
3. Cliquer sur un numéro pour le marquer. Re-cliquer dessus l'enlève (en cas d'erreur).

| Raccourci | Effet |
|---|---|
| `4` `2` | marque le 42 (deux chiffres = validé tout seul) |
| `7` puis `Entrée` | marque le 7 |
| `Retour arrière` | corrige la saisie |
| `Ctrl` + `Z` | annule le dernier numéro |

Réglages dans le pupitre :

- **Gauche / Droite / Plein** : place de l'affichage sur l'écran public ;
- **Changer d'écran** : s'il y a plus de deux écrans ;
- **Rouvrir** : si la fenêtre d'affichage a été fermée ;
- **Grelots** : coupe ou remet le son.

La partie est enregistrée dans `%APPDATA%\bingo-jean-mich-mich\partie.json`.

## Tester sans rien installer

Ouvrir `src/renderer/control.html` et `src/renderer/display.html` dans Chrome ou Edge (deux onglets) : ils se synchronisent entre eux. Pratique pour voir le rendu, mais pour la soirée, utilisez l'application.

## Pour les développeurs

- `src/state.js` : la logique de la partie (sans dépendance), testée par `npm test` ;
- `src/main.js` : les deux fenêtres Electron, le placement sur les écrans, la sauvegarde ;
- `src/preload.js` : le pont entre les fenêtres et le processus principal ;
- `src/renderer/` : les deux écrans (HTML/CSS/JS sans framework).
