# Vidéo (6) : service de montage pour créateurs

Identité propre à cette vidéo (sans lien avec Video Pro AI) : ambre et orange sur fond sombre, carte de fin crème, polices Inter Tight et Instrument Serif.

Refaire la vidéo, à partir des outils communs de `montage/` et `montage/video-4/setup.sh` :
1. `npm i --ignore-scripts @fontsource-variable/inter-tight @fontsource/instrument-serif`, puis copier ce dossier par-dessus les outils.
2. Extraire la brute dans `work/raw.mp4`, débruiter la voix avec `voix.py`.
3. Détourer : `node rvm/run.cjs 14-232 240-456 464-684 700-900 901-1008 1017-1118 1128-1240 1242-1358`.
4. `python clips.py d br dim fin` (vidéos des cartes), `python audio.py` (voix, musique et effets originaux).
5. `sh all.sh` : rendu, montage et export HD et version légère.

Les textes et leurs temps sont dans `studio/timeline.js`.
