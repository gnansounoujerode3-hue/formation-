// Vidéo (6), service de montage. Temps en secondes de la vidéo BRUTE.
export const FPS=30, SEG=[[20,118],[146,226],[255,401],[410,454],[473,607],[615,668],[691,935],[944,1007],[1019,1116],[1129,1238],[1244,1312]], END=1313;
export const TOTAL=1230;
export function T(s){const f=s*30;let o=0;for(const[a,b]of SEG){if(f<a)return o/30;if(f<=b+1)return(o+f-a)/30;o+=b-a+1}return(o+f-END)/30}
export function src(t){let f=t*30+1e-6,o=0;for(const[a,b]of SEG){const n=b-a+1;if(f<o+n)return(a+f-o)/30;o+=n}return(END+f-o)/30}
export const cues=[
 {k:'L',y:1200,x:120,out:2.14,lines:[['m',['Tu',.7],['crées',.84]],['b',['régulièrement',1.02]],['s',['du',1.52],['contenu',1.68]]]},
 {k:'L',y:1230,x:120,out:2.96,lines:[['s',['face',2.14],['caméra',2.4]]]},
 {k:'L',y:1210,x:120,out:3.96,lines:[['m',['pour',2.96],['tes',3.08]],['b',['réseaux',3.22]],['s',['sociaux',3.46],['?',3.75]]]},
 {k:'c',y:1180,w:[['Alors…',4.92]],out:5.5},
 {k:'L',y:1190,x:120,out:6.3,lines:[['m',['j’ai',5.55]],['s',['quelque',5.72],['chose',5.92]]]},
 {k:'L',y:1200,x:120,out:7.56,lines:[['m',['qui',6.3],['pourrait',6.4]],['b',['vraiment',6.62]],['s',['t’intéresser',6.98]]]},
 {k:'L',y:1190,x:120,out:9.6,lines:[['m',['Tu',8.55],['as',8.64],['sûrement',8.72]],['s',['remarqué',9.02]]]},
 {k:'L',y:1200,x:120,out:10.84,lines:[['m',['que',9.6],['produire',9.8]],['b',['régulièrement',10.14]]]},
 {k:'L',y:1200,x:120,out:11.8333,lines:[['m',['du',10.84],['contenu',10.92]],['s',['professionnel',11.18]]]},
 {k:'L',y:1540,x:120,out:13.4,lines:[['m',['demande',11.84]],['b',['énormément',12.2]],['s',['de',12.76],['temps',13.0]]]},
 {k:'L',y:1590,x:120,out:15.1667,lines:[['m',['surtout',13.7],['au',13.98]],['b',['moment',14.16]],['s',['du',14.38],['montage',14.54]]]},
 {k:'L',y:1190,x:120,out:16.42,lines:[['m',['Et',15.82],['si',15.94]],['s',['tu',16.04],['pouvais',16.14]]]},
 {k:'c',y:1180,w:[['simplement',16.44],['nous',16.94]],out:17.1667},
 {k:'L',y:1560,x:120,out:18.75,lines:[['m',['nous',17.17],['envoyer',17.24],['tes',17.6]],['b',['vidéos',17.76]],['s',['brutes',18.1]]]},
 {k:'L',y:1540,x:120,out:20.2667,lines:[['m',['enregistrées',18.77],['avec',19.24]],['s',['ton',19.4],['téléphone',19.56]]]},
 {k:'c',y:1180,w:[['et',20.5],['nous',20.66],['laisser',20.8],['nous',21.1],['occuper',21.28]],out:21.64},
 {k:'L',y:1200,x:120,out:22.3,lines:[['m',['du',21.64]],['S',['reste',21.8],['?',22.02]]]},
 {k:'L',y:1230,x:120,out:24.02,lines:[['m',['Nous',23.12],['les',23.28]],['b',['transformons',23.4]]]},
 {k:'L',y:1230,x:120,out:25.24,lines:[['m',['en',24.02],['vidéos',24.08]],['s',['professionnelles',24.36]]]},
 {k:'c',y:1190,w:[['avec',25.36],['des',25.55]],out:25.7},
 {k:'L',y:1625,x:120,out:27.2333,lines:[['b',['mises',25.74],['en',25.96],['scène',26.08]],['s',['captivantes',26.3]]]},
 {k:'L',y:1250,x:120,out:28.36,lines:[['m',['des',27.24]],['b',['effets',27.36]],['s',['visuels',27.66]]]},
 {k:'L',y:1090,x:120,out:29.94,lines:[['m',['et',28.37],['un',28.48],['rendu',28.6],['beaucoup',28.94],['plus',29.2]],['s',['travaillé',29.4]]]},
 {k:'L',y:1130,x:120,out:33.56,lines:[['m',['Tu',29.98],['gardes',30.1]]]},
 {k:'L',y:1190,x:120,out:35.3,lines:[['m',['Nous',34.04],['nous',34.14],['chargeons',34.28]],['b',['simplement',34.64]]]},
 {k:'L',y:1545,x:120,out:37.2333,lines:[['m',['de',35.3],['donner',35.36],['une',35.56]],['s',['autre',35.78],['dimension',35.98]],['m',['à',36.52],['tes',36.66],['vidéos',36.8]]]},
 {k:'c',y:1180,w:[['Alors,',37.72],['si',38.2],['tu',38.4],['veux',38.5]],out:38.6333},
 {k:'L',y:1535,x:120,out:40.2333,lines:[['m',['des',38.64],['contenus',38.76],['qui',39.18]],['b',['reflètent',39.36]],['s',['réellement',39.78]]]},
 {k:'L',y:1200,x:120,out:41.3,lines:[['m',['ton',40.24]],['s',['professionnalisme',40.4]]]},
 {k:'L',y:1200,x:120,out:42.56,lines:[['b',['envoie-nous',41.5]],['s',['tes',41.9],['vidéos',42.06]]]},
 {k:'L',y:1200,x:120,out:43.7667,lines:[['m',['et',42.56],['laisse-nous',42.68],['faire',43.04]],['S',['le',43.2],['reste',43.34]]]},
];
export const scenes=[[11.8333,13.4,'horloge'],[13.6667,15.1667,'edition'],[17.1667,20.2667,'phone'],[25.7,27.2333,'decors'],[35.3,37.2333,'dimension'],[38.6333,40.2333,'mur'],[43.7667,47,'end']];
export const finder=[2.14,2.96], social=[3.2,3.97], wipe=[23.0333,25.2], sliders=[28.42,29.94], checks=[[30.46,'naturel','smiley'],[31.66,'message','chat-circle-text'],[32.72,'personnalité','user-focus']], checksOut=33.56;
export const fast=[[11.83,12.2],[13.66,14.0],[17.16,17.6],[17.7,18.2],[19.15,19.75],[25.7,26.1],[26.15,26.95],[35.3,35.7],[38.63,39.1],[43.76,44.3]];
