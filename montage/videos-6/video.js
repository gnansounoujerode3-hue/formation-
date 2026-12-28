// VIDEO 6 PREMIUM — « Tu crées du contenu face caméra ? » — service de montage vidéo.
// Identité NEUTRE (charbon + or), sans logo ni marque, écran final sobre sans bouton.
// Mêmes SEG/SEGMENTS que v1 (audio inchangé) ; upgrades : transitions burst/leak/punch/whip,
// fenêtre d'envoi UI, cadre REC, checklist animée, dérive caméra, typo en tier inférieur.
setSeg([[0,118],[134,230],[250,404],[408,452],[471,603],[608,670],[688,814],[815,898],[900,1009],[1019,1119],[1129,1240],[1244,1316]],46)
//  S0 edit[0,118]   Tu crées régulièrement du contenu face caméra pour tes réseaux sociaux ?
//  S1 edit[118,214] Alors, j'ai quelque chose qui pourrait vraiment t'intéresser.
//  S2 edit[214,368] Produire régulièrement du contenu pro demande énormément de temps,
//  S3 edit[368,412] surtout au moment du montage.
//  S4 edit[412,544] Et si tu pouvais simplement nous envoyer tes vidéos brutes enregistrées avec ton téléphone
//  S5 edit[544,606] et nous laisser nous occuper du reste ?
//  S6 edit[606,732] Nous les transformons en vidéos professionnelles avec des mises en scène captivantes,
//  S7 edit[732,815] des effets visuels et un rendu beaucoup plus travaillé.
//  S8 edit[815,924] Tu gardes ton naturel, ton message et ta personnalité.
//  S9 edit[924,1024]Nous nous chargeons simplement de donner une autre dimension à tes vidéos.
//  S10 edit[1024,1135] Alors, si tu veux des contenus qui reflètent réellement ton professionnalisme,
//  S11 edit[1135,1207] envoie-nous tes vidéos et laisse-nous faire le reste.
const FC=(a,b,s,z,o={})=>({k:'face',a,b,s,z,o:[.5,.30],...o})
const LP=1207
const ENDA=1150
SH=[
 // S0 — accroche, push-in
 FC(0,118,0,[1.06,1.11],{snap:.14}),
 // S1 — alors…
 FC(118,214,134,[1.02,1.06],{snap:.06}),
 // S2 — produire … énormément de temps (split dynamique)
 FC(214,300,250,[1.10,1.15],{snap:.07}),
 FC(300,368,336,[1.04,1.09],{snap:.05}),
 // S3 — surtout au moment du montage -> JAUGE
 {k:'jauge',a:368,b:412,hot:400},
 // S4 — envoyer tes vidéos brutes : visage -> FENÊTRE D'ENVOI -> visage + CADRE REC
 FC(412,452,471,[1.06,1.12],{snap:.10}),
 {k:'upload',a:452,b:480},
 FC(480,544,539,[1.04,1.09],{snap:.05,view:[488,538]}),
 // S5 — nous occuper du reste ?
 FC(544,606,608,[1.12,1.18],{snap:.08,sy:66}),
 // S6 — on transforme -> TIMELINE 3D puis visage
 {k:'timeline',a:606,b:672,title:'Montage en cours',cap:''},
 FC(672,732,754,[1.06,1.10],{snap:.06}),
 // S7 — effets visuels -> EFFETS (balayage) ; rendu -> AVANT/APRÈS 3D
 {k:'effets',a:732,b:772,s:815,z:[1.08,1.11],o:[.5,.30],t0:734,t1:760},
 {k:'render',a:772,b:815,t0:778,t1:806,cap:''},
 // S8 — tu gardes ton naturel
 FC(815,878,900,[1.08,1.13],{snap:.07}),
 FC(878,924,963,[1.03,1.07],{snap:.05}),
 // S9 — nous nous chargeons -> CHECKLIST puis visage
 {k:'check',a:924,b:984},
 FC(984,1024,1079,[1.06,1.10],{snap:.06,sy:66}),
 // S10 — professionnalisme (énergie haute)
 FC(1024,1090,1129,[1.10,1.15],{snap:.08,sy:68}),
 FC(1090,1135,1195,[1.04,1.08],{snap:.05,sy:68}),
 // S11 — envoie-nous tes vidéos -> écran final sobre
 FC(1135,1150,1244,[1.05,1.09],{snap:.06,sy:68}),
 {k:'end',a:ENDA,b:TOTAL}]
END={l1:'Envoie-nous tes vidéos',l2:'on s’occupe du reste',fs:104}
// ---- transitions premium (burst: rafale, leak: fuite, punch: zoom, whip: flou latéral)
TRANS=[
 {t:0,k:'burst',len:18,a:.95,ph:.4},
 {t:118,k:'punch',a:.07},
 {t:140,k:'whip',len:6},
 {t:214,k:'burst',len:16,a:.8,ph:1.2},
 {t:300,k:'whip',len:6},
 {t:368,k:'leak',len:14,a:.9},
 {t:412,k:'punch',a:.075},
 {t:452,k:'whip',len:6},
 {t:480,k:'punch',a:.06},
 {t:544,k:'leak',len:14,a:.85},
 {t:606,k:'burst',len:16,a:.85,ph:2.1},
 {t:672,k:'punch',a:.07},
 {t:732,k:'leak',len:14,a:.9,ph:0},
 {t:772,k:'punch',a:.065},
 {t:815,k:'whip',len:6},
 {t:878,k:'whip',len:6},
 {t:924,k:'burst',len:16,a:.85,ph:.9},
 {t:984,k:'punch',a:.07},
 {t:1024,k:'leak',len:14,a:.9},
 {t:1090,k:'whip',len:6},
 {t:1135,k:'punch',a:.08}]
// flashs d'accent discrets (les transitions portent l'énergie)
FLASH=[[0,.20],[118,.16],[214,.18],[368,.20],[412,.16],[544,.18],[606,.20],[672,.14],[732,.18],[772,.16],[815,.15],[924,.20],[984,.14],[1024,.18],[ENDA,.55]]
ICO=[]
// ---- captions mot à mot (tier inférieur, mots-clés héro) ----
// S0
stack(0,118,540,1150,[['sm',76,0,0,[['Tu ',e(.78)],['crées ',e(.98)],['régulièrement',e(1.5)]]],['m b',132,0,4,[['du ',e(1.6)],['contenu',e(1.74)]]],['s',200,SCR,-30,[['face ',e(2.16)],['caméra',e(2.42)]],16]],{center:1})
stack(30,118,540,1350,[['sm',72,0,0,[['pour ',e(2.84)],['tes ',e(3.06)],['réseaux',e(3.24)]]],['s',172,SCR,-18,[['sociaux ',e(3.44)],['?',e(3.7)]],8]],{center:1})
// S1
stack(118,214,540,1150,[['sm',74,0,0,[['Alors,',e(4.54)]]],['m b',126,0,4,[['j’ai ',e(5.4)],['quelque ',e(5.74)],['chose',e(5.9)]]],['s',176,SCR,-28,[['qui ',e(6.18)],['pourrait ',e(6.36)],['vraiment',e(6.58)]],10]],{center:1})
stack(152,214,540,1348,[['s',182,SCR,-22,[['t’',e(6.96)],['intéresser',e(7.12)]],8]],{center:1})
// S2
stack(214,300,132,1130,[['sm',70,0,0,[['Produire ',e(9.62)],['régulièrement',e(10.12)]]],['m b',122,0,4,[['du ',e(10.66)],['contenu ',e(10.82)],['professionnel',e(11.18)]]]],{lit:1})
stack(300,368,540,1200,[['sm',74,0,0,[['demande ',e(11.82)],['énormément',e(12.2)]]],['s',214,RED,-24,[['de ',e(12.76)],['temps',e(13.12)]],10]],{center:1,big:1})
// S3
stack(368,412,540,1360,[['sm',76,0,0,[['surtout ',e(13.68)],['au ',e(13.94)],['moment',e(14.2)]]],['s',204,RED,-22,[['du ',e(14.36)],['montage',e(14.54)]],10]],{center:1,big:1})
// S4 (fenêtre d'envoi 452-480 : légende sous la carte)
stack(412,480,132,1150,[['sm',68,0,0,[['Et ',e(15.8)],['si ',e(15.94)],['tu ',e(16.04)],['pouvais',e(16.16)]]],['m b',124,0,4,[['simplement ',e(16.44)],['nous ',e(16.88)],['envoyer',e(17.16)]]]],{lit:1})
stack(480,544,132,1320,[['sm',72,0,0,[['tes ',e(17.6)],['vidéos ',e(17.74)],['brutes',e(18.08)]]],['s',188,SCR,-26,[['avec ',e(19.24)],['ton ',e(19.38)],['téléphone',e(19.56)]],10]],{lit:1})
// S5
stack(544,606,540,1215,[['sm',76,0,0,[['et ',e(20.36)],['nous ',e(20.64)],['laisser',e(20.78)]]],['m b',120,0,4,[['nous ',e(21.1)],['occuper',e(21.28)]]],['s',198,SCR,-30,[['du ',e(21.66)],['reste ',e(21.8)],['?',e(22.08)]],10]],{center:1})
// S6
stack(606,672,132,1240,[['m b',134,0,0,[['Nous ',e(23.02)],['les ',e(23.24)],['transformons',e(23.36)]]],['s',190,SCR,-24,[['en ',e(23.9)],['vidéos ',e(24.04)],['professionnelles',e(24.34)]],8]],{lit:1})
stack(672,732,132,1200,[['sm',70,0,0,[['avec ',e(25.2)],['des ',e(25.52)],['mises ',e(25.74)],['en ',e(25.98)],['scène',e(26.06)]]],['s',202,SCR,-22,[['captivantes',e(26.24)]],8]],{lit:1})
// S7
stack(732,772,132,1600,[['sm',72,0,0,[['des ',e(27.22)],['effets ',e(27.32)],['visuels',e(27.62)]]]],{lit:1})
stack(772,815,132,1540,[['m b',124,0,4,[['et ',e(28.2)],['un ',e(28.46)],['rendu',e(28.6)]]],['s',186,SCR,-24,[['beaucoup ',e(28.94)],['plus ',e(29.18)],['travaillé',e(29.38)]],8]],{lit:1})
// S8
stack(815,878,132,1160,[['m b',130,0,0,[['Tu ',e(30.0)],['gardes ',e(30.08)],['ton ',e(30.36)],['naturel',e(30.44)]]]],{lit:1})
stack(878,924,132,1330,[['sm',72,0,0,[['ton ',e(31.48)],['message',e(31.64)]]],['s',186,SCR,-22,[['et ',e(32.06)],['ta ',e(32.62)],['personnalité',e(32.76)]],8]],{lit:1})
// S9 (checklist 924-984 : légende au-dessus du panneau)
stack(924,984,540,1450,[['sm',72,0,0,[['Nous ',e(34.04)],['nous ',e(34.12)],['chargeons',e(34.26)]]],['m b',126,0,4,[['simplement ',e(34.64)],['de ',e(35.02)],['donner',e(35.32)]]]],{center:1})
stack(984,1024,540,1190,[['s',192,SCR,-24,[['une ',e(35.56)],['autre ',e(35.74)],['dimension',e(35.98)]],8]],{center:1})
// S10
stack(1024,1135,540,1215,[['sm',74,0,0,[['Alors, ',e(38.2)],['si ',e(38.24)],['tu ',e(38.4)],['veux',e(38.52)]]],['m b',118,0,4,[['des ',e(38.64)],['contenus ',e(38.76)],['qui ',e(39.18)],['reflètent ',e(39.32)],['réellement',e(39.78)]]],['s',172,SCR,-26,[['ton ',e(40.22)],['professionnalisme',e(40.36)]],6]],{center:1})
go()
