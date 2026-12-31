# Studio de rendu « Vidéo Pro AI » — 100 % gratuit, aucun outil payant

Chaîne de production professionnelle qui transforme une vidéo brute verticale
(parlant face caméra, avec piste de sous-titres intégrée type CapCut) en vidéo
de formation premium, dans le style des références du marché
(sous-titres animés mot-à-mot façon créateurs US).

## Outils installés et utilisés (tous libres / gratuits)

| Outil | Rôle | Licence |
|---|---|---|
| FFmpeg 9.0.2 (binaire statique via le package pip `imageio-ffmpeg`) | Décodage, filtres vidéo/audio, encodage H.264/AAC | GPL (usage local) |
| libass (intégré à FFmpeg) | Rendu des sous-titres animés ASS | MIT |
| Python 3 + Pillow + NumPy | VAD audio, carte de fin, couverture, pad d'ambiance | libres |
| Montserrat (ExtraBold/Black/Bold…) + Caveat | Typographies des sous-titres et des visuels | SIL OFL (gratuites) |
| Vosk + modèle `vosk-model-small-fr-0.22` | Transcription de secours (passages sans sous-titres) | Apache 2.0 |
| Votre logo `LOGO (2).png` | Filigrane + carte de fin (variante blanche générée) | — |

Aucun abonnement, aucun watermark d'outil, aucun coût.

### Transcription de secours (Vosk)

Si la vidéo brute a un trou dans sa piste de sous-titres (parole non légendée),
on transcrit l'audio avec Vosk puis on injecte le résultat au pipeline :

```bash
.venv/bin/pip install vosk
# modèle français (miroir GitHub kercre123/vosk-models, gratuit)
unzip -d _studio/models vosk-model-small-fr-0.22.zip
.venv/bin/python _studio/transcribe.py audio.wav fr > gap.srt
.venv/bin/python _studio/render_pro.py "video.mp4" --stem video-X --extra-srt gap.srt
```

Le script `transcribe.py` produit un SRT horodaté à partir du WAV 16 kHz mono.

## Traitement appliqué (master vertical)

1. **Montage rythmique (VAD)** — détection de la parole réelle dans l'audio :
   le silence d'amorce avant la première phrase est réduit à ~1,15 s de marche
   d'introduction ; les pauses mortes > 0,8 s sont resserrées à ~0,34 s.
   Sur « Vidéo sans titre (7).mp4 » : 46,26 s → 42,80 s de contenu.
2. **Restauration image** — débruitage léger (`hqdn3d`), étalonnage chaud
   (contraste +5 %, saturation +12 %), netteté (`unsharp`) maîtrisée pour
   éviter les halos sur une source déjà compressée.
3. **Sous-titres premium synchronisés** — vos sous-titres CapCut intégrés sont
   réalignés sur la VAD (chaque mot reçoit un horaire réel), puis découpés en
   blocs de 1 à 3 mots avec effet « pop » (fondu + zoom) ; les mots-clés
   (≥ 8 lettres ou vocabulaire de marque : *premium, vidéo pro, brutes…*)
   s'affichent en violet `#7C3AED` aux couleurs de votre logo.
4. **Habillage** — titre d'introduction pendant la marche d'ouverture
   (« VIDÉO PRO AI PRÉSENTE — Vos vidéos brutes deviennent premium »),
   filigrane logo en haut à droite, fondus enchaînés, carte de fin brandée
   (logo blanc sur dégradé violet, signature, appel à l'action) avec pad
   musical doux synthétisé en local.
5. **Son studio** — passe-haut 70 Hz, débruitage FFT (`afftdn`), dé-esslage,
   EQ (nettoyage 250 Hz, présence 4 kHz, air 10 kHz), compression douce,
   normalisation loudnorm **en 2 passes** : **−13,95 LUFS mesurés, −1,45 dBTP**
   (standard plateformes ≈ −14 LUFS / −1,5 dBTP), limiteur final.
6. **Encodage** — H.264 High Profile, CRF 18, 1080×1920, 30 fps,
   AAC 192 kb/s 48 kHz, métadonnées FR, `faststart` (lecture immédiate web),
   piste de sous-titres FR embarquée (mov_text) + fichier `.srt` séparé retimé.

## Livrables (`_studio/output/`)

Dernier rendu : **`Vidéo sans titre (11).mp4`** (stem `video-11`).

- `video-11_pro_vertical_1080x1920.mp4` — **master vertical** (TikTok/Reels/Shorts) — 46,4 s
- `video-11_pro_16x9_1920x1080.mp4` — version **plateformes de formation**
  (vidéo centrée sur fond flouté)
- `video-11_couverture_1080x1920.jpg` — couverture (« Vendre des formations premium »)
- `video-11_sous-titres.srt` — sous-titres propres retimés après montage

Le passage **8,04–16,21 s** de la source n'avait **aucun sous-titre** (parole présente
mais non légendée) : il a été transcrit avec Vosk
(`_studio/assets/gap_video11.srt`) puis fusionné via `--extra-srt`.

Rendu précédent (vidéo 7) : `video-pro-ai_*` (master 42,8 s).

## Réutiliser sur vos autres vidéos (CREATION 1–8, Vidéo sans titre 4/6/9/10…)

Prérequis : la vidéo source doit contenir une **piste de sous-titres intégrée**
(c'est le cas de vos exports actuels) et être verticale.

```bash
python3 -m venv .venv
.venv/bin/pip install -r _studio/requirements.txt
.venv/bin/python _studio/render_pro.py "Vidéo sans titre (4).mp4" --stem video-4
```

Adaptations possibles via les options de `render_pro.py` (aucune modification du code requise) :

```bash
.venv/bin/python _studio/render_pro.py "Vidéo sans titre (11).mp4" \
    --stem video-11 \
    --extra-srt _studio/assets/gap_video11.srt \
    --title-w "Vos vidéos brutes" --title-v "deviennent premium" \
    --cover-at 25 --cover-l1 "VENDRE DES" --cover-l2 "FORMATIONS" \
    --cover-l3 "PREMIUM" --cover-sub "Tes vidéos doivent refléter ton expertise."
```

- `--extra-srt` : fusionne un SRT externe (passage transcrit) aux sous-titres extraits ;
- `--title-w` / `--title-v` : titre d'introduction (blanc / violet) ;
- `--cover-at`, `--cover-l1..l3`, `--cover-sub` : instant figé et textes de la couverture ;
- `--no-16x9` : n produire que le master vertical.

Réglages internes (`render_pro.py`) :
- durée de la carte de fin : `CARD_DUR = 2.2` ;
- seuil de détection des silences (VAD) : `thr_db=-36` et pause minimale `> 0.80 s` ;
- couleurs des mots-clés : styles ASS `Keyword` (`#7C3AED`).

## Notes techniques importantes (pour ne pas reproduire les bugs)

- **Overlay + image en boucle** : toujours ajouter `overlay=...:shortest=1`
  (sinon l'overlay prolonge indéfiniment la sortie avec la dernière image
  répétée — l'image du filigrane est en boucle infinie) et forcer
  `settb=AVTB,setpts=N/(30*TB)` des deux côtés pour des timestamps constants.
- **Format Dialogue ASS** : 10 champs obligatoires
  (`Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text`) ;
  un champ manquant fait afficher le champ Effect littéralement à l'écran.
- Le filtre `cas` (sharpening adaptatif) a été écarté : excellent rendu mais
  ~25× plus lent sur CPU limité et gonfle le bitrate en amplifiant le grain ;
  `unsharp` donne un résultat visuellement équivalent ici.
- Le rendu se fait **segment par segment** puis assemblage par copie de flux :
  graphe simple et rapide (~8-10 fps constatés), évite les blocages du
  méga-graphe concat complet.
