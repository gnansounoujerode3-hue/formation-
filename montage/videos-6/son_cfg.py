# VIDEO 6 — musique NEUTRE, chaleureuse et posée (Ré majeur, ~100 BPM), calée sur les coupes.
SEG=[[0,118],[134,230],[250,404],[408,452],[471,603],[608,670],[688,814],[815,898],[900,1009],[1019,1119],[1129,1240],[1244,1316]]
TOT=1253; END=1150
TR=-2                                   # transpose douce -> chaleur
# accords : Ré majeur lumineux, progression I–V–vi–IV (D–A–Bm–G)
CH=[([50,54,57,62,66],38),   # D
    ([45,52,57,61,64],33),   # A
    ([47,54,59,62,66],35),   # Bm
    ([43,50,55,59,62],31)]   # G
MOT=[66,69,73,74,73,69,66,62, 64,69,71,69,66,64,62,61]   # motif chantant et chaud
PAT=dict(arp=[0,2,4,2,3,4,2,4],bass=[(0,1),(1.5,.6),(2.5,.7),(3.25,.55)],oct=(2.5,),
         kick=(0,1.5,2.5),snare=[(1,.7),(3,.75)],swing=.012,open=1,shaker=1)
# sections (frame_début, frame_fin, type, bb_secondes, décalage accord)
SECT=[(0,214,'soft',.60,0),        # accroche posée
      (214,412,'tense',.60,1),     # le problème : légerement tendu
      (412,606,'full',.585,0),     # la solution s'ouvre
      (606,815,'full',.575,0),     # ce qu'on en fait (énergie)
      (815,1024,'full',.585,2),    # tu restes toi
      (1024,1150,'soft',.60,3)]    # appel final, on redescend vers l'écran sobre
def sfx(g):
    W,Hit,Boom,Thud,Pop,Tick,Rise,Shim,Tone,e=[g[k] for k in('W','Hit','Boom','Thud','Pop','Tick','Rise','Shim','Tone','eT')]
    put,fx,fr,pitch,swa,tap,till,fxw=[g[k] for k in('put','fx','fr','pitch','swa','tap','till','fxw')]
    # accroche
    Boom(0,.30); W(2,.5,300,5000,.28)
    for i in range(4): Pop(24+i*3,.85+.1*i,.18,(-.4,.4,-.3,.3)[i])
    W(118,.32,600,6000,.22); Thud(118,.20); Pop(150,.8,.2)
    # problème -> tension
    W(214,.4,400,5000,.26); Thud(300,.26); W(300,.35,3000,400,.2)
    h=e(13.12)
    for i in range(3): Pop(370+i*5,.9+.1*i,.24,(-.3,0,.3)[i])
    Rise(400,.7,.22); Boom(400,.45); Hit(400,.28)      # pic "montage" (jauge)
    # solution -> ouverture
    W(412,.4,400,7000,.28); Hit(412,.22,1)
    for i,s in enumerate((17.74,18.08)):
        f=e(s); Pop(f,1.0+.1*i,.22,(-.3,.3)[i])
    W(544,.32,600,6000,.22); Thud(598,.22)
    # ce qu'on en fait
    W(606,.45,350,8000,.30); Hit(606,.24,1); Shim(606,.14)
    t0,t1=614,640; W((t0+t1)/2+2,(t1-t0)/30*1.2,300,8000,.26,.55)   # timeline qui se remplit
    for k in range(10): Tick(612+k*2.4,1.1+.05*k,.16,.2*(-1)**k)
    W(672,.3,500,6000,.2); Pop(705,1.0,.22)
    W(732,.4,300,8000,.30,.55); Shim(752,.16)            # balayage effets visuels
    W(772,.5,300,7000,.28); Thud(772,.24)                 # avant/après (rendu)
    for k in range(6): Tick(778+k*4,1.0+.06*k,.14)
    W(815,.35,600,6000,.2); Thud(798,.22)
    # tu restes toi
    W(815,.4,400,7000,.26)
    for i,f in enumerate((828,898)): Tone(f,84+(0,7)[i],.8,.10)
    W(924,.45,300,7000,.28)                               # mur d'outils
    for k in range(12): Pop(926+k*2.6,.75+.04*k,.10+.004*k,.45*(-1)**k)
    s=952; Rise(s,.6,.18); Hit(s,.34); Boom(s,.34); W(s+6,.8,7000,300,.30,.25)
    W(984,.32,500,6000,.2)
    # appel final + écran sobre
    W(1024,.4,400,6000,.24); Pop(e(38.52),1.0,.2); Thud(e(40.36),.22)
    W(1130,1.0,300,8000,.30,.6)
    for i in range(6): Tone(1140+i*2.2,72+(0,2,4,7,9,12)[i],.7,.07)
    Rise(END,1.0,.24); Boom(END,.6); Hit(END,.34); Shim(END+1,.16)
    W(END+3,.4,700,7000,.14); Pop(END+18,.7,.28); Shim(END+22,.12,91)
