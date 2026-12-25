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
| Votre logo `LOGO (2).png` | Filigrane + carte de fin (variante blanche générée) | — |

Aucun abonnement, aucun watermark d'outil, aucun coût.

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

- `video-pro-ai_pro_vertical_1080x1920.mp4` — **master vertical** (TikTok/Reels/Shorts) — 29 Mo
- `video-pro-ai_pro_16x9_1920x1080.mp4` — version **plateformes de formation**
  (vidéo centrée sur fond flouté) — 18 Mo
- `video-pro-ai_couverture_1080x1920.jpg` — couverture (« Des vidéos brutes au niveau premium »)
- `video-pro-ai_sous-titres.srt` — sous-titres propres retimés après montage

## Réutiliser sur vos autres vidéos (CREATION 1–8, Vidéo sans titre 4/6/9/10…)

Prérequis : la vidéo source doit contenir une **piste de sous-titres intégrée**
(c'est le cas de vos exports actuels) et être verticale.

```bash
python3 -m venv .venv
.venv/bin/pip install -r _studio/requirements.txt
.venv/bin/python _studio/render_pro.py "Vidéo sans titre (4).mp4" --stem video-4
```

Adaptations possibles dans `render_pro.py` :
- image de couverture : l'instant figé est à 18,6 s (`make_cover`) — ajustez selon la vidéo ;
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
