# Le bingo de Jean Mich Mich : design

Validé le 2 décembre 2026 sur la maquette « Bingo 1995 – maquette ».

## Intention
Animer une soirée bingo de Noël : l'animateur marque les boules tirées sur son portable, le public voit le numéro et la grille sur un deuxième écran.

## Objectifs
- Pupitre 1–90 (clic + clavier), annuler le dernier, nouvelle partie avec confirmation.
- Affichage public en demi-écran (gauche/droite) ou plein écran, sur le second écran automatiquement.
- Style dessin de Noël ; titre « Le bingo de Jean Mich Mich ».
- Robuste : sauvegarde continue, reprise après plantage, marche hors ligne.

## Non-objectifs
Tirage aléatoire automatique, cartons des joueurs, vérification des gagnants.

## Approches envisagées
- **Electron (retenue)** : deux fenêtres natives, gestion multi-écrans par l'API `screen`, `.exe` Windows via electron-builder.
- Page web dans le navigateur : rien à installer, mais placement sur le second écran et demi-écran manuels.
- Python/Tkinter : léger, mais le rendu dessiné est beaucoup plus pénible à obtenir.

## Choix laissés au constructeur (pris)
- Côté par défaut : droite.
- Son « grelots » synthétisé par WebAudio, aucun fichier audio.
- Mise à l'échelle des maquettes (960×1080 et 1280×800) à la taille de la fenêtre.
