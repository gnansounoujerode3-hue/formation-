# Vidéo (7) : service de montage premium

Même traitement que la vidéo (6), mais identité propre à cette vidéo (sans lien avec
Video Pro AI) : noir chaud et or champagne, carte de fin crème, polices Inter Tight
et Cormorant Garamond italique. Le présentateur y parle de « contenu premium » et de
« dimension premium » : l'or et le cadre qui s'ouvre en relief suivent ce discours.

Refaire la vidéo, à partir des outils communs de `montage/` :
1. `npm i --ignore-scripts @fontsource-variable/inter-tight @fontsource/cormorant-garamond`, puis copier ce dossier par-dessus les outils.
2. Extraire la brute dans `work/raw.mp4`, débruiter la voix avec `voix.py` (DeepFilterNet3).
3. Détourer : `node rvm/run.cjs 36-238 244-471 472-690 684-908 928-1022 1050-1144 1152-1386`.
4. `python clips.py d br dim fin` (vidéos des cartes), `python audio.py` (voix, musique et effets originaux en la mineur, 106 bpm).
5. `sh all.sh` : rendu, montage et export HD et version légère.

Les plans gardés (`SEG`), les textes et leurs temps sont dans `studio/timeline.js`.
Les transitions déjà incrustées dans la brute (vers 7,8 s, 15,5 s, 23,2 s, 30,8 s et
38,5 s) sont évitées par les coupes ou par `ix()` dans `comp.py`.
