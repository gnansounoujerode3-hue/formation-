# Rend les scènes « personnages » et les insère dans les montages déjà livrés, sans réencoder le reste (copie du flux aux images clés).
# Part des versions du commit b1e29cb (visuels IA). Usage : sh remplacer.sh
cd /home/user/tools; . venv/bin/activate; D=/home/user/formation-/montage/personnages-9-10; W=work/rp; mkdir -p $W; F=bin/ffmpeg
CV="scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv"
rendre(){ # video ; plages
 v=$1; shift; python $D/preparer.py $v; rm -rf work/ov; SHARD=0/2 node studio/render.mjs $* & SHARD=1/2 node studio/render.mjs $* & wait
 n=0; for r in $*; do n=$((n+1)); python comp.py run ${r%-*} $((${r#*-}+1)) $W/s${v}_$n.mp4; done; }
coller(){ # source sortie qualité(args) ; suite de « k0 debut fin k1 scene »
 s=$1; o=$2; q=$3; hd=$4; shift 4; i=0; LS=""
 for t in $*; do IFS=: read k0 a b k1 sc <<X
$t
X
  i=$((i+1)); N=$W/n$i.mp4
  if [ $k0 -lt $a ]; then $F -v error -y -i $hd -i $sc -filter_complex "[0:v]trim=start_frame=$k0:end_frame=$a,setpts=PTS-STARTPTS,format=yuv420p[p];[1:v]setpts=PTS-STARTPTS,$CV[n];[p][n]concat=n=2:v=1:a=0,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv[x]" -map "[x]" -c:v libx264 -preset slow $q -profile:v high $N
  else $F -v error -y -i $sc -vf "$CV" -c:v libx264 -preset slow $q -profile:v high $N; fi
  LS="$LS $k0:$k1:$N"; done
 python $D/coller.py $s $o $LS; }
[ -n "$SANS_RENDU" ] || { rendre 9 526-695; rendre 10 429-515 834-867; }
cd /home/user/formation-; mkdir -p /home/user/tools/$W/o; for n in Video-Pro-AI_montage-final_1080x1920 Video-Pro-AI_version-legere_WhatsApp Video-10_Pro-AI_montage-final_1080x1920 Video-10_Pro-AI_version-legere_WhatsApp; do git show b1e29cb:rendu/$n.mp4 > /home/user/tools/$W/o/$n.mp4; done; cd - >/dev/null
# mêmes réglages que export.sh : indispensable pour que les segments soient compatibles
H="-crf 17 -maxrate 11M -bufsize 22M"; L="-crf 23 -maxrate 3200k -bufsize 6400k"
A=$W/o/Video-Pro-AI_montage-final_1080x1920.mp4; B=$W/o/Video-10_Pro-AI_montage-final_1080x1920.mp4
P9="398:526:696:696:$W/s9_1.mp4"; P10="385:429:516:516:$W/s10_1.mp4 834:834:868:868:$W/s10_2.mp4"
coller $A $W/9.mp4 "$H" $A $P9
coller $W/o/Video-Pro-AI_version-legere_WhatsApp.mp4 $W/9l.mp4 "$L" $A $P9
coller $B $W/10.mp4 "$H" $B $P10
coller $W/o/Video-10_Pro-AI_version-legere_WhatsApp.mp4 $W/10l.mp4 "$L" $B $P10
echo ok > $W/fini
