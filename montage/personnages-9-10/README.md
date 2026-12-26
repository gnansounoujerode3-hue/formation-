# Vidéos 9 et 10 : vrais personnages à la place des visuels IA

- `preparer.py 9|10` : adapte le studio de `montage/video-4` aux scènes de galerie de la vidéo 9 ou 10.
- `remplacer.sh` : rend ces scènes et les insère dans les montages du commit `b1e29cb`.
- `coller.py` : remplace un segment entre deux images clés, le reste du flux est copié tel quel (`pip install av`).

Extraits : ceux de `montage/video-4/README.md`, plus `assets/clips/b2` (CREATION 2 à 16.0 s) et `assets/clips/b1` (CREATION 1 à 8.0 s), 100 images, même recadrage.

Les sources `montage/` (vidéo 9) et `montage/video-10/` contiennent encore l'ancienne galerie `v_*.jpg` : relancer `remplacer.sh` après tout nouveau rendu complet, en changeant la version de départ.
