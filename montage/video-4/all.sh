cd /home/user/tools; . venv/bin/activate
SHARD=0/2 node studio/render.mjs 0-1033 > work/r0.log 2>&1 & SHARD=1/2 node studio/render.mjs 0-1033 > work/r1.log 2>&1 & wait
echo ok > work/rdone
python comp.py run 0 500 work/pA.mp4 & python comp.py run 500 1034 work/pB.mp4 & wait
sh export.sh; echo ok > work/xdone
