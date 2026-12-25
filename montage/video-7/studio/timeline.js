// Vidéo (7), service de montage premium. Temps en secondes de la vidéo BRUTE.
export const FPS=30, SEG=[[36,238],[244,432],[472,672],[684,908],[928,1022],[1050,1144],[1152,1359]], END=1362;
export const TOTAL=1291;
export function T(s){const f=s*30;let o=0;for(const[a,b]of SEG){if(f<a)return o/30;if(f<=b+1)return(o+f-a)/30;o+=b-a+1}return(o+f-END)/30}
export function src(t){let f=t*30+1e-6,o=0;for(const[a,b]of SEG){const n=b-a+1;if(f<o+n)return(a+f-o)/30;o+=n}return(END+f-o)/30}
export const cues=[
 {k:'L',y:760,x:120,out:3.48,lines:[['m',['Tu',1.86],['crées',2.3]],['b',['régulièrement',2.5]],['s',['du',2.98],['contenu',3.14]]]},
 {k:'L',y:760,x:120,out:4.96,lines:[['m',['pour',3.48],['tes',3.62]],['b',['réseaux',3.76]],['s',['sociaux,',3.98]]]},
 {k:'L',y:760,x:120,out:6.52,lines:[['m',['mais',4.96],['est-ce',5.06],['que',5.24]],['b',['tes',5.3],['vidéos',5.42]],['s',['reflètent',5.76]]]},
 {k:'L',y:760,x:120,out:7.93,lines:[['m',['vraiment',6.2]],['b',['ton',6.52],['niveau',6.76]],['s',['de',6.96],['professionnalisme',7.08]]]},
 {k:'L',y:800,x:120,out:10.3,lines:[['m',['Tu',8.14],['passes',8.34],['du',8.5],['temps',8.66]],['b',['à',8.82],['enregistrer',8.92]],['s',['tes',9.36],['vidéos',9.5]]]},
 {k:'L',y:1590,x:120,out:12.36,lines:[['m',['mais',10.52],['le',10.64]],['b',['montage',10.64]],['s',['les',11.56],['effets,',11.66]]]},
 {k:'L',y:1540,x:120,out:14.4,lines:[['m',['les',12.36],['illustrations',12.82]],['b',['te',13.1],['prennent',13.36]],['s',['encore',13.5],['plus',13.82],['de',14.0],['temps',14.0]]]},
 {k:'L',y:820,x:120,out:18.04,lines:[['m',['Et',16.02],['si',16.46],['tu',16.68],['pouvais',16.94]],['s',['simplement',16.94]]]},
 {k:'L',y:1560,x:120,out:20.38,lines:[['m',['tes',18.18],['vidéos',18.52]],['b',['face',18.52],['caméra,',18.72]],['s',['nous',19.46],['les',19.7],['envoyer',19.7]]]},
 {k:'L',y:1560,x:120,out:22.4,lines:[['m',['et',20.14],['nous',20.38],['laisser',20.48]],['b',['nous',20.7],['occuper',20.84]],['s',['de',21.22],['toute',21.38],['la',21.56],['transformation',21.72],['?',22.14]]]},
 {k:'L',y:880,x:120,out:26.04,lines:[['m',['Nous',23.08],['transformons',23.34]],['b',['tes',23.86],['vidéos',24.02],['brutes',24.32]],['s',['en',24.68],['contenu',24.9],['premium',25.26]]]},
 {k:'L',y:1625,x:120,out:28.26,lines:[['m',['avec',26.04],['des',26.3]],['b',['mises',26.46],['en',26.66],['scène',26.74]],['s',['cinématographiques',26.92]]]},
 {k:'L',y:1090,x:120,out:30.27,lines:[['m',['des',28.26],['effets',28.4]],['b',['visuels',28.64]],['s',['et',29.12],['des',29.3],['illustrations',29.44],['professionnelles.',29.88]]]},
 {k:'L',y:920,x:120,out:33.34,lines:[['m',['Tu',31.18],['conserves',31.3]],['b',['ton',31.74],['message,',31.82]],['s',['ta',32.56],['personnalité',32.62]]]},
 {k:'L',y:1020,x:120,out:36.3,lines:[['m',['Nous',35.26],['nous',35.5],['occupons',35.62]],['b',['simplement',36.02]]]},
 {k:'L',y:1545,x:120,out:38.13,lines:[['m',['de',36.3],['donner',36.58],['une',36.76]],['s',['dimension',36.9],['premium',37.24]],['m',['à',37.68],['tes',37.88],['contenus.',37.96]]]},
 {k:'L',y:1535,x:120,out:40.86,lines:[['m',['Alors,',38.52],['ne',38.68],['perds',38.9]],['b',['plus',39.16],['ton',39.24],['temps',39.4]],['s',['avec',39.58],['le',39.74],['montage.',39.92]]]},
 {k:'L',y:1535,x:120,out:42.3,lines:[['b',['Envoie-nous',40.86]],['s',['tes',41.3],['vidéos',41.44],['brutes',41.8]]]},
 {k:'L',y:1000,x:120,out:44.78,lines:[['m',['et',42.26],['laisse',42.74]],['b',['Vidéo',42.9],['Pro',43.32],['AI',43.7]],['s',['leur',43.94],['donner',44.1],['une',44.38]]]},
 {k:'L',y:1050,x:120,out:45.3,lines:[['m',['toute',44.56],['nouvelle',44.78]],['s',['dimension.',45.06]]]},
];
export const scenes=[[10.32,12.36,'edition'],[12.4,14.4,'horloge'],[18.04,22.4,'phone'],[26.04,28.26,'decors'],[36.3,38.3,'dimension'],[38.63,42.3,'mur'],[45.4,47.9,'end']];
export const finder=[1.9,3.5], social=[3.5,4.9], wipe=[23.05,25.55], sliders=[28.9,30.15], checks=[[31.74,'message','chat-circle-text'],[32.56,'personnalité','user-focus'],[33.52,'authenticité','heart']], checksOut=34.07;
export const fast=[[10.32,10.8],[12.4,12.9],[18.04,18.5],[19.4,19.9],[26.04,26.5],[36.3,36.8],[38.63,39.1],[45.4,45.9]];
