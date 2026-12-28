# Montage de « Vidéo sans titre (10).mp4 »

Mêmes outils que `montage/` (br.mjs, tr.py, matte.cjs, package.json, assets/). Ce dossier contient les fichiers propres à cette vidéo.

1. `voix.py` : débruitage de la voix (DeepFilterNet3) vers `work/voix.wav`
2. `matte.cjs` : détourage vers `work/matte/`
3. `node studio/render.mjs 0-1088` : titres et scènes 3D vers `work/ov/`
4. `python comp.py run 0 545 work/pA.mp4` et `run 545 1089 work/pB.mp4` : étalonnage et assemblage
5. `python audio.py` puis `sh export.sh`
