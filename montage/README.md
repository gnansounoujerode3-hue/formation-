# Montage Vidéo Pro AI – fichiers de travail

Tout est gratuit : ffmpeg, Chromium headless, Whisper small, UVR-MDX-NET Voc_FT, Robust Video Matting, Depth Anything V2,
polices Montserrat et Mr Dafoe (OFL), icônes Lucide (ISC), échantillons audio Sonic Pi (CC0). La musique est générée par `audio.py`.

Ordre : `sep.py` (isole la voix) → `matte.py` + `fill.py` (détourage) → `frames.py` (étalonnage) → `logo.py` + `creations.py`
(logo et vidéos du client, agrandies par Real-ESRGAN si besoin) → `audio.py` (musique, sound design, mix) → `render.mjs` (motion design) → `final.sh` (export).

À modifier facilement dans `scripts/comp.js` :
- `SUB` : liste des abonnements et prix affichés sur l'ordinateur
- `CAPS` (`stack` / `singles`) : textes à l'écran
- `buildBrand` : slogan et bouton de l'écran final

Les scripts attendent un dossier `/home/user/tools` contenant `raw.mp4`, les modèles et `node_modules`.

Contenu : `audio/` (voix isolée, musique, bruitages et mix final, en FLAC), `visuels/` (images IA), `scripts/`,
`package.json` et `requirements.txt` (dépendances). Les modèles IA ne sont pas inclus : ils viennent de dépôts publics.

Contrôle du son : `python controle_son.py ../audio` liste les mots où la musique passe trop près de la voix (nécessite `work/ref48.wav`, le son de la vidéo de référence en 48 kHz).

Installation : `bash montage/installer.sh` recrée `/home/user/tools` (outils, modèles, logo et créations lus sur `main`).

`logo/logo-fond-sombre.png` : version du logo avec texte blanc, pour fonds sombres. `visuels/`, `depth.py` et `broll.py` servaient à la première version et ne sont plus utilisés.
