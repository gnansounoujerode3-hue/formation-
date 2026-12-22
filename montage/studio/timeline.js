// Temps exprimés en secondes de la vidéo BRUTE ; T() convertit vers le montage.
export const FPS=30, SEG=[[38,391],[404,877],[887,1138],[1151,1212]];
export const TOTAL=1206;
export function T(s){const f=s*30;let o=0;for(const[a,b]of SEG){if(f<a)return o/30;if(f<=b+1)return(o+f-a)/30;o+=b-a+1}return(o+f-1213)/30}
// c = légende mot à mot ; L = lockup [ [style, mot, temps, ...]... par ligne ]
const B='b',M='m',S='s',X='x'; // small / big / script / xl
export const cues=[
 {k:'L',y:1130,x:250,out:1.98,lines:[['m',['Tu',1.36],['penses',1.52]],['s',['vraiment',1.72]]]},
 {k:'c',y:1190,w:[['qu’il',1.98],['faut',2.18],['dépenser',2.32]],out:2.68},
 {k:'L',y:1210,x:190,out:4.38,lines:[['m',['des',2.68]],['x',['milliers',2.88]],['b',['de',3.32],['francs',3.46],['CFA',3.78]]]},
 {k:'c',y:1190,w:[['pour',4.38],['créer',4.74]],out:5.04},
 {k:'L',y:1215,x:170,out:6.6,lines:[['m',['des',5.04],['vidéos',5.22],['IA',5.56]],['s',['professionnelles',5.92],['?',6.3]]]},
 // B-roll 1 : légendes basses
 {k:'c',y:1610,z:62,w:[['Entre',7.1],['les',7.24],['abonnements',7.44],['aux',7.9],['outils',8.12],['IA,',8.45],['les',9.16],['logiciels',9.27],['et',9.85],['les',10.1],['crédits…',10.24]],out:11.02},
 // B-roll 2 rouge
 {k:'L',y:1250,x:210,red:1,out:13.08,lines:[['m',['ton',11.12],['budget',11.22],['peut',11.5]],['b',['rapidement',11.76]],['s',['exploser',12.28]]]},
 {k:'L',y:1110,x:250,out:14.02,lines:[['s',['Pourtant',13.54]]]},
 {k:'L',y:1130,x:230,out:14.92,lines:[['m',['je',14.02],['vais',14.14],['te',14.24]],['x',['montrer',14.34]],['s',['comment',14.6]]]},
 {k:'c',y:1190,w:[['obtenir',14.92]],out:15.5},
 {k:'L',y:1200,x:230,out:16.58,lines:[['m',['ce',15.5],['genre',15.68],['de',15.86]],['x',['résultat',16.02]]]},
 {k:'c',y:1230,w:[['avec',16.58],['des',17.04],['outils',17.26],['que',17.62],['tu',17.78],['peux',17.9],['utiliser',18.04]],out:18.54},
 {k:'L',y:1250,x:120,out:19.19,lines:[['S',['gratuitement',18.54]]]},
 // B-roll 3
 {k:'L',y:1500,x:150,out:22.0,lines:[['m',['tu',19.76],['pourras',19.86],['créer',20.08],['des',20.3]],['b',['personnages',20.44]],['s',['ultra',20.94],['réalistes',21.28]]]},
 {k:'L',y:1500,x:150,out:23.5,lines:[['m',['des',22.02]],['b',['publicités',22.1]],['s',['professionnelles',22.54]]]},
 {k:'L',y:1500,x:150,out:24.86,lines:[['m',['et',23.5],['des',23.62]],['b',['présentations',23.76]],['s',['de',24.36],['produits',24.5]]]},
 {k:'L',y:1160,x:200,out:26.17,lines:[['m',['qui',24.88]],['b',['captivent',25.06]],['s',['l’attention',25.58]]]},
 // Marque
 {k:'C',y:1215,out:27.94,lines:[['m',['Avec',26.62]],['x',['Vidéo',26.88],['Pro',27.24],['AI',27.5]]]},
 {k:'L',y:1130,x:230,out:29.23,lines:[['m',['tu',27.96],['apprends',28.04],['une',28.32]],['x',['méthode',28.42]],['s',['complète',28.74]]]},
 {k:'c',y:1130,w:[['Tu',29.62],['payes',29.75],['ta',29.9],['formation',29.98],['et',30.4],['tu',30.55],['n’as',30.64],['plus',30.76],['besoin',30.9],['d’abonnements',31.18],['payants',31.56],['supplémentaires',31.9]],out:32.56},
 {k:'L',y:1140,x:210,out:33.6,lines:[['m',['pour',32.56],['reproduire',32.7]],['m',['ces',33.18]],['s',['créations',33.3]]]},
 // Rouge
 {k:'L',y:1330,x:250,red:1,out:34.84,lines:[['m',['Alors',33.66]],['x',['arrête',34.06]],['s',['de',34.38],['croire',34.46]]]},
 {k:'c',y:1235,w:[['que',34.84],['créer',34.95],['des',35.18],['vidéos',35.34],['professionnelles',35.58],['est',36.38],['réservé',36.46]],out:36.96},
 {k:'L',y:1330,x:210,red:1,strike:[37.62],out:37.96,lines:[['m',['à',36.96],['ceux',37.06],['qui',37.24],['ont',37.36]],['s',['les',37.46],['moyens',37.56]]]},
 {k:'L',y:1330,x:130,out:39.36,lines:[['m',['Rejoins',38.38]],['x',['Vidéo',38.68],['Pro',38.93],['AI',39.12]]]},
 {k:'L',y:1340,x:240,out:40.42,lines:[['m',['et',39.36],['passe',39.6],['à',39.82]],['S',['l’action',39.94]]]},
];
// plans plein écran [début, fin, nom]
export const scenes=[[6.6,11.02,'laptop'],[11.02,13.08,'shatter'],[19.19,24.86,'cards'],[26.17,27.94,'brand'],[33.6,34.84,'lock'],[40.42,42.6,'end']];
export const behind=[{t:18.54,out:19.19,text:'0 FCFA',y:205}];
export const icons=[{a:29.72,b:32.56,ic:'graduation-cap',x:380,ok:1,mark:30.3},{a:31.05,b:32.56,ic:'credit-card',x:640,ok:0,mark:31.75}];
