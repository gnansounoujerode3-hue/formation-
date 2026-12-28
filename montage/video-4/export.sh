cd /home/user/tools
F="[0:v]setpts=PTS-STARTPTS[a];[1:v]setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1:a=0,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv,split[x][y]"
bin/ffmpeg -v error -y -i work/pA.mp4 -i work/pB.mp4 -i work/mix.wav -filter_complex "$F" \
 -map "[x]" -map 2:a -c:v libx264 -preset slow -crf 17 -maxrate 11M -bufsize 22M -profile:v high -c:a aac -b:a 256k -movflags +faststart work/final.mp4 \
 -map "[y]" -map 2:a -c:v libx264 -preset slow -crf 23 -maxrate 3200k -bufsize 6400k -profile:v high -c:a aac -b:a 160k -movflags +faststart work/final_light.mp4
