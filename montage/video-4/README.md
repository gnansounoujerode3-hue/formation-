# Montage de « Vidéo sans titre (4).mp4 »

Mêmes outils que `montage/` (br.mjs, tr.py, matte.cjs, package.json, assets/).

1. `voix.py` : débruitage de la voix vers `work/voix.wav`
2. `matte.cjs 23-86 99-192 241-278 335-401 430-490 562-619 730-764 802-833 879-950 982-1068` : détourage
3. Extraits de CREATION 1 à 6 en images 720x1200 dans `assets/clips/cN/` (débuts : 15.0, 28.6, 23.4, 15.6, 20.2, 12.9 s ; 130 images), recadrés `crop=iw*.8:iw*.8*5/3:iw*.1:0`. `assets/clips/sw/` : CREATION 3 à 17.6 s, `crop=816:1451:132:0`, 1080x1920, 60 images
4. `audio.py`, puis `all.sh` : titres et scènes 3D, étalonnage, assemblage, export
