#!/bin/bash
# Recrée l'espace de travail complet (outils, modèles, sources) dans /home/user/tools
set -e
R=$(cd "$(dirname "$0")/.." && pwd); T=/home/user/tools; mkdir -p $T/work $T/ext $T/assets $T/in; cd $T
cp $R/montage/package.json $R/montage/requirements.txt .; cp $R/montage/scripts/* work/; cp $R/montage/visuels/* assets/ 2>/dev/null || true
mkdir -p assets/logo; cp $R/montage/logo/* assets/logo/; cp $R/montage/audio/mix-final.flac .
for i in 1 2 3 4 5 6; do git -C $R show "origin/main:CREATION $i.mp4" > in/c$i.mp4; done; git -C $R show "origin/main:LOGO (2).png" > in/logo.png
cp "$R/Vidéo sans titre (9).mp4" raw.mp4; cp "$R/reference 7.mp4" ref.mp4
python3 -m venv venv; (venv/bin/pip install -q -r requirements.txt; echo pip ok) & (npm i --silent --no-audit --no-fund --ignore-scripts; echo npm ok) &
g(){ git clone -q --depth 1 --filter=blob:none --sparse https://github.com/$1 ext/$2 && git -C ext/$2 sparse-checkout set --no-cone "$3" && echo $2 ok; }
g accellware/cli-ai-instrumental-remover mdx "/models/mdxnet/UVR-MDX-NET-Voc_FT.onnx" &
g xlite-dev/RVM-Inference rvm "/examples/hub/onnx/cv/rvm_mobilenetv3_fp32.onnx" &
g Geekgineer/Depths-CPP dep "/models/vits.onnx" &
g IbrahimGhadre/realesrgan-mobile sr "/android/ncnn-app/app/src/main/assets/" &
g sonic-pi-net/sonic-pi spi "/etc/samples" &
wait
ln -sf $(venv/bin/python -c "import imageio_ffmpeg as i;print(i.get_ffmpeg_exe())") ffmpeg; cp node_modules/ffprobe-static/bin/linux/x64/ffprobe ffprobe; chmod +x ffprobe
node -e "const z=require('zlib'),f=require('fs');f.writeFileSync('al.tar',z.brotliDecompressSync(f.readFileSync('node_modules/@sparticuz/chromium/bin/al2023.tar.br')))"; mkdir -p syslib; tar xf al.tar -C syslib; rm al.tar
find syslib | head -5; ls node_modules/@skillninja/*
mkdir -p whisper; P=node_modules/@skillninja/shortmovie-telop-model-p; cp ${P}0/*.json whisper/; cat ${P}0/model.bin.part0 ${P}1/model.bin.part1 ${P}2/model.bin.part2 ${P}3/model.bin.part3 > whisper/model.bin
echo "$(grep -oE '[0-9a-f]{64}' ${P}0/model.sha256 | head -1)  whisper/model.bin" | sha256sum -c
