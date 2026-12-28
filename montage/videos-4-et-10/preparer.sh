#!/bin/bash
# Prépare un dossier de montage après installer.sh. Usage, depuis la racine du dépôt :
#   bash montage/installer.sh && bash montage/videos-4-et-10/preparer.sh 10      (ou 4)
set -e
V=$1; D=$(cd "$(dirname "$0")" && pwd); R=$(cd "$D/../.." && pwd); T=/home/user/tools; P=$T/p$V; mkdir -p $P/work $T/assets
for x in ext assets node_modules venv ffmpeg ffprobe in syslib whisper; do ln -sfn $T/$x $P/$x; done
git -C "$R" show "origin/main:Vidéo sans titre ($V).mp4" > $P/raw.mp4
cp $D/commun/* $P/work/; cp $D/video-$V/*.* $P/work/; mkdir -p $P/audio; cp $D/video-$V/audio/* $P/audio/
cat <<X
Prêt : $P. Ensuite, depuis ce dossier :
  . venv/bin/activate; export LD_LIBRARY_PATH=\$PWD/syslib/lib:\$PWD/syslib PYTHONPATH=work
  python work/sep.py                 # voix isolée (à lancer seul : gourmand en mémoire)
  python work/matte.py; python work/fill.py; python work/frames.py 0 1
  python work/logo.py; python work/creations.py; node work/produits.mjs
  python work/moteur_son.py
  node work/shot.mjs 30 200 500      # images de contrôle dans work/t
  node work/render.mjs 0 2 & node work/render.mjs 1 2 & wait
  bash work/final.sh sortie.mp4
X
