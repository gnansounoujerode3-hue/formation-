# Vidéo 8 — reconstruction du montage

## Source et timeline

Source : `Vidéo sans titre (8).mp4`, 1080×1920, 30 fps, 1342 frames.

La timeline utilise des intervalles **semi-ouverts** `[début, fin)` en frames source :

- `[18,187)`
- `[232,418)`
- `[418,626)`
- `[652,849)`
- `[880,1091)`
- `[1107,1342)`

Les six segments totalisent 1206 frames (40,2 s), suivis de 90 frames de carte finale :
**1296 frames, soit 43,2 s**. Les mêmes correspondances sont utilisées pour l'image et le son.

## Fichiers de cette reconstruction

- `timeline.json` : intervalles, nombre de frames et échantillons audio par frame.
- `captions.json` : cues éditoriaux et timings mot à mot remappés.
- `captions.srt` : version sous-titres des mêmes cues.
- `render.py` : compositeur RGB, overlays alpha, captions et carte finale.

Les fichiers de travail, les stems et les exports sont générés hors du dépôt dans
`/home/user/tools/p8/`. La source exacte est `/home/user/tools/p8/raw.mp4`.

## Rendu

```bash
/home/user/tools/venv/bin/python montage/video-8/render.py sheet \
  --output /home/user/tools/p8/work/qc/reconstructed_sheet.jpg

/home/user/tools/venv/bin/python montage/video-8/render.py video \
  --output /home/user/tools/p8/work/silent8.mp4
```

Le compositeur travaille en RGB jusqu'à l'envoi à FFmpeg (`rawvideo`, `rgb24`).
Aucun masque de personne n'est nécessaire pour ces overlays ; les fonds sont opaques.

## Audio

`mapped_raw.wav` est le remappage exact des six intervalles de la source, avec les
fades de 240 échantillons aux coupures et 90 frames de silence final. Le master
`work/master8.wav` est normalisé à **−14,0 LUFS**, avec un true peak mesuré à
**−1,8 dBFS**, en 48 kHz stéréo et 43,2 s.

Les stems de séparation ne sont pas utilisés comme preuve de mix : leur somme
reconstitue la piste source et leur séparation n'a pas été validée.

## Contrôles

- Mapping vérifié sur les coupures : lecture séquentielle identique à la lecture
  directe des frames source (`maxdiff 0` sur les frames testées).
- Export court contrôlé : H.264, 1080×1920, 30 fps, 30 frames pour 1 s.
- Planche de contrôle : `/home/user/tools/p8/work/qc/reconstructed_sheet_v3.jpg`.
- MP4 final : `rendu/video-8_montage-final.mp4`.
- Contrôle du MP4 : H.264 1080×1920, 30 fps, 1296 frames, 43,2 s ; audio AAC
  48 kHz stéréo, 43,2 s ; décodage complet sans erreur ; aucun écran noir détecté.
- Planche extraite du MP4 final : `/home/user/tools/p8/work/qc/final_sheet.jpg`.
- Mesure audio du MP4 après encodage AAC : **−14,1 LUFS**, true peak **−1,6 dBFS**.
