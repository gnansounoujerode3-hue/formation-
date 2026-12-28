// Vidéo (10). Temps en secondes de la vidéo BRUTE ; T() convertit vers le montage, src() fait l'inverse.
export const FPS=30, SEG=[[15,48],[61,819],[831,998],[1005,1056]], END=1057;
export const TOTAL=1089;
export function T(s){const f=s*30;let o=0;for(const[a,b]of SEG){if(f<a)return o/30;if(f<=b+1)return(o+f-a)/30;o+=b-a+1}return(o+f-END)/30}
export function src(t){let f=t*30,o=0;for(const[a,b]of SEG){const n=b-a+1;if(f<o+n)return(a+f-o)/30;o+=n}return(END+f-o)/30}
export const cues=[
 {k:'L',y:1150,x:200,out:1.63,lines:[['m',['Tu',.5],['vends',.64],['des',.76]],['x',['produits',.88]],['s',['digitaux',1.12],['?',1.3]]]},
 {k:'c',y:1190,w:[['Alors,',2.03],['tu',2.28],['dois',2.5]],out:2.86},
 {k:'L',y:1200,x:180,out:4.0,lines:[['s',['absolument',2.86]],['b',['découvrir',3.42]]]},
 {k:'c',y:1190,w:[['ce',4.0],['que',4.2]],out:4.38},
 {k:'L',y:1215,x:150,out:5.6,lines:[['b',['l’intelligence',4.38]],['s',['artificielle',4.9]]]},
 {k:'L',y:1220,x:200,out:6.7667,lines:[['m',['peut',5.6],['faire',5.82],['pour',6.06]],['s',['ton',6.22],['business',6.36]]]},
 // produits
 {k:'c',y:1560,z:62,w:[['Que',6.88],['tu',6.98],['vendes',7.08]],out:7.3},
 {k:'L',y:1540,x:150,out:8.24,lines:[['m',['des',7.3]],['s',['formations',7.46]]]},
 {k:'L',y:1540,x:150,out:8.92,lines:[['m',['des',8.26]],['s',['e-books',8.36]]]},
 {k:'L',y:1540,x:150,out:9.38,lines:[['m',['des',8.94]],['s',['templates',9.0]]]},
 {k:'L',y:1540,x:150,out:10.7,lines:[['m',['ou',9.4],['des',9.64]],['b',['fichiers',9.78]],['s',['numériques',10.04]]]},
 // ordinateur
 {k:'c',y:1610,z:60,w:[['créer',10.72],['de',11.14],['belles',11.34],['publicités',11.6],['peut',12.1],['vite',12.34],['devenir',12.6]],out:12.98},
 {k:'L',y:1585,x:190,red:1,out:13.7333,lines:[['S',['coûteux',12.98]]]},
 {k:'L',y:1190,x:210,out:14.74,lines:[['m',['Avec',13.75],['les',13.86]],['b',['bonnes',14.0]],['s',['méthodes',14.24]]]},
 {k:'c',y:1190,w:[['tu',14.74],['peux',14.84],['créer',14.98]],out:15.2},
 // galerie
 {k:'L',y:1500,x:150,out:16.76,lines:[['m',['des',15.2]],['b',['personnages',15.3]],['s',['ultra',15.76],['réalistes',16.14]]]},
 {k:'L',y:1500,x:150,out:18.1,lines:[['m',['et',16.78],['des',16.88]],['b',['publicités',16.98]],['s',['professionnelles',17.4]]]},
 {k:'c',y:1190,w:[['en',18.12],['utilisant',18.3]],out:18.8},
 {k:'L',y:1520,x:150,out:20.3,lines:[['m',['des',18.8],['outils',18.86]],['b',['accessibles',19.08]],['S',['gratuitement',19.6]]]},
 {k:'L',y:1200,x:200,out:20.92,lines:[['m',['C’est',20.32]],['x',['exactement',20.44]]]},
 {k:'L',y:1200,x:210,out:21.8,lines:[['m',['ce',20.92],['que',21.1],['je',21.24]],['s',['t’apprends',21.34]]]},
 // positionnement
 {k:'L',y:1160,x:190,out:24.86,lines:[['m',['Tu',23.2],['investis',23.34],['dans',23.9],['la',24.02]],['s',['formation',24.16]]]},
 {k:'c',y:1150,w:[['pas',24.9],['dans',25.16],['une',25.34],['multitude',25.5]],out:25.9},
 {k:'L',y:1330,x:130,red:1,out:27.7,lines:[['b',['d’abonnements',25.94]],['s',['supplémentaires',26.5]]]},
 {k:'c',y:1190,w:[['Si',27.74]],out:27.94},
 {k:'L',y:1200,x:210,out:29.0667,lines:[['m',['tu',27.95],['veux',28.04]],['b',['apprendre',28.18]],['s',['à',28.44],['créer',28.62]]]},
 {k:'L',y:1500,x:150,out:30.2,lines:[['m',['tes',29.07],['propres',29.14]],['b',['publicités',29.42]],['s',['vidéo',29.86]]]},
 {k:'L',y:1330,x:190,red:1,strike:[31.55],out:31.97,lines:[['m',['sans',30.26],['multiplier',30.56]],['s',['les',31.04],['dépenses',31.22]]]},
 {k:'L',y:1195,x:165,out:33.27,lines:[['m',['Rejoins',32.0]]]},
 {k:'L',y:1375,x:170,out:35.2333,lines:[['m',['Ton',33.56],['business',33.68],['peut',34.06]],['x',['aller',34.44]],['s',['plus',34.64],['loin',34.86]]]},
];
export const scenes=[[6.7667,10.7,'products'],[10.7,13.7333,'laptop'],[15.2,18.1,'cards'],[18.8,20.3,'free'],[21.8,23.1667,'brand'],[25.9,27.9333,'shatter'],[29.0667,30.2,'cards'],[35.2333,38,'end']];
export const behind=[{t:4.4,out:5.6,text:'IA',y:165,z:330}];
export const icons=[{a:24.2,b:25.9,ic:'graduation-cap',ok:1,mark:24.5},{a:25.3,b:25.9,ic:'credit-card',ok:0,mark:25.56}];
export const brand={t:21.8,v:21.86,p:22.24,a:22.42};
export const tile={t:32.32,out:33.27,v:32.36,p:32.7,a:32.86};
// flou de mouvement : sous-images
export const fast=[[6.76,7.2],[8.1,8.45],[8.78,9.1],[9.46,9.8],[10.0,10.5],[10.7,11.1],[12.1,12.8],[15.2,15.7],[16.6,17.1],[18.8,19.2],[19.5,20.0],[21.8,22.4],[25.9,26.2],[26.55,27.4],[29.06,29.5],[35.23,35.8]];
