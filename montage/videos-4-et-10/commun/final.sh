# run from the project folder: bash work/final.sh <output.mp4>
. venv/bin/activate
python - <<'P'
import cv2,glob,os,json,numpy as np
os.makedirs('work/seq',exist_ok=True); m=[]
for f in range(json.load(open('work/rendu.json'))['total']):
    s=sorted(glob.glob(f'work/out/{f:04d}_?.png')); p=f'work/out/{f:04d}.png'; d=f'work/seq/{f:04d}.png'
    if os.path.lexists(d): os.remove(d)
    if s:
        a=[(cv2.imread(x).astype('float32')/255)**2.2 for x in s]        # linear-light average = true film shutter
        cv2.imwrite(d,((sum(a)/len(a))**(1/2.2)*255).round().astype('uint8'),[16,1])
    elif os.path.exists(p): os.symlink(os.path.abspath(p),d)
    else: m.append(f)
print('missing',m)
P
if [ -f work/mix_pre.wav ]; then
# two-pass loudness: -14 LUFS / -1 dBTP (social platforms)
J=$(./ffmpeg -hide_banner -i work/mix_pre.wav -af loudnorm=I=-14:TP=-1.2:LRA=9:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p')
g(){ echo "$J" | grep "\"$1\"" | grep -oE -- "-?[0-9.]+" | tail -1; }
./ffmpeg -v error -y -i work/mix_pre.wav -af "volume=$(python -c "print(-14-($(g input_i)))")dB,aresample=192000,alimiter=limit=0.84:attack=2:release=60:level=0,aresample=48000" -c:a pcm_s24le work/master.wav
else ./ffmpeg -v error -y -i mix-final.flac -c:a pcm_s24le work/master.wav; fi      # sound unchanged: reuse the saved mix
./ffmpeg -v error -y -framerate 30 -i work/seq/%04d.png -i work/master.wav -vf "noise=c0s=5:c0f=t+u,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset slow -crf 16 -profile:v high -level 4.2 -x264-params "aq-mode=3:deblock=-1,-1:keyint=60" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 320k -movflags +faststart "$1" 2>&1 | tail -1
./ffmpeg -hide_banner -i "$1" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I:|Peak:|LRA:)"; ls -la "$1"
