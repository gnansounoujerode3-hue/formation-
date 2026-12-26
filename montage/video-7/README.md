# Vidéo (7) : le parcours premium

Montage entièrement repensé pour cette vidéo, aux couleurs de Video Pro AI :
violet du logo (#7b00ff, #5a00e0, #33008f), Archivo élargi, et le vrai logo
animé pièce par pièce. Le montage suit le discours en actes :

1. **Le doute** — une carte de profil type réseau social (« Toi ») qui se
   demande si les vidéos reflètent vraiment le niveau de professionnalisme,
   avec un badge « ? » doré.
2. **La charge** — les boîtes MONTAGE, EFFETS, ILLUSTRATIONS s'empilent et
   basculent sous le poids des mots « encore plus de temps ».
3. **Le portail** — la vidéo brute est aspirée dans un vortex doré et ressort
   transformée (« nous laisser nous occuper de toute la transformation »).
4. **Le sceau PREMIUM** — l'image monte en grade (rampe premium), puis un
   sceau couronne doré est apposé au mot « premium », suivi des barres de
   cinéma perforées pour les « mises en scène cinématographiques ».
5. **Le suivi FX** — cadre de tracking sur le présentateur, puis les icônes
   (lecture, caméra, flèche, étoile, cœur) se dessinent en traits dorés.
6. **La signature** — portrait encadré d'or pendant « Tu conserves ton
   message, ta personnalité… », avec « ton authenticité » et une empreinte.
7. **La dimension** — au mot « dimension premium », les couches se séparent
   en profondeur (premier plan décalé, fond flouté) avec des anneaux dorés.
7 bis. **Le logo** — sur « laisse Vidéo Pro AI… », flash blanc et le vrai
   logo s'assemble pièce par pièce au rythme des mots, avec une explosion de
   pixels violets : la signature de la formation.
8. **L'envoi** — des avions de papier dorés traversent l'écran pendant
   « Envoie-nous tes vidéos brutes », puis carte de fin violette :
   portrait dans un anneau, « une toute nouvelle dimension »,
   bouton « On s'occupe du reste ».

Musique originale en la mineur (106 bpm) et effets sonores recréés pour ces
nouveaux moments (chocs des boîtes, aspiration du portail, tampon du sceau,
bips HUD, traits qui se dessinent, avions de papier). Mix à -14 LUFS.

Refaire la vidéo, à partir des outils communs de `montage/` :
1. `npm i --ignore-scripts @fontsource-variable/archivo @fontsource-variable/inter-tight @fontsource/cormorant-garamond`, puis copier ce dossier par-dessus les outils.
2. Extraire la brute dans `work/raw.mp4`, débruiter la voix avec `voix.py` (DeepFilterNet3).
3. Détourer : `node rvm/run.cjs 36-238 244-471 472-690 684-908 928-1022 1050-1144 1152-1386`.
4. `python clips.py d br dim fin` (vidéos des cartes), `python audio.py` (voix, musique et effets originaux).
5. `sh all.sh` : rendu, montage et export HD et version légère.

Les plans gardés (`SEG`), les textes, les scènes et leurs temps sont dans
`studio/timeline.js`. Les transitions déjà incrustées dans la brute (vers
7,8 s, 15,5 s, 23,2 s, 30,8 s et 38,5 s) sont évitées par les coupes ou par
`ix()` dans `comp.py`. Les temps des fenêtres d'effets (`sealWin`,
`cinemaWin`, `hudWin`, `lineWin`, `dimWin`, `planesWin`) sont en secondes de
la vidéo brute, comme les `cues`.
