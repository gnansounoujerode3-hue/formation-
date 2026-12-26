// Vidéo (4). Temps en secondes de la vidéo BRUTE ; T() convertit vers le montage, src() fait l'inverse.
export const FPS=30, SEG=[[23,86],[99,192],[241,278],[285,318],[335,401],[432,628],[648,1111]], END=1112;
export const TOTAL=1034;
export function T(s){const f=s*30;let o=0;for(const[a,b]of SEG){if(f<a)return o/30;if(f<=b+1)return(o+f-a)/30;o+=b-a+1}return(o+f-END)/30}
export function src(t){let f=t*30+1e-6,o=0;for(const[a,b]of SEG){const n=b-a+1;if(f<o+n)return(a+f-o)/30;o+=n}return(END+f-o)/30}
export const cues=[
 {k:'L',y:1190,x:170,out:1.76,lines:[['m',['Tu',.8],['veux',.88],['faire',1.0],['la',1.14]],['s',['publicité',1.24]]]},
 {k:'L',y:1190,x:180,out:2.86,lines:[['m',['de',1.76],['tes',1.86]],['x',['produits',1.98]],['s',['digitaux',2.26]]]},
 {k:'c',y:1190,w:[['mais',3.43],['tu',3.76]],out:4.5},
 {k:'L',y:1330,x:190,out:5.4,lines:[['b',['n’aimes',4.53],['pas',4.8]],['s',['apparaître',4.96]]]},
 {k:'L',y:1330,x:190,out:6.43,lines:[['m',['devant',5.4],['une',5.68]],['s',['caméra',5.84],['?',6.1]]]},
 {k:'L',y:1200,x:200,out:9.29,lines:[['m',['Peut-être',8.13],['que',8.38]],['m',['tu',8.5],['es',8.6]],['S',['timide',8.72]]]},
 {k:'L',y:1520,x:150,out:10.63,lines:[['m',['que',9.57],['tu',9.66]],['b',['n’aimes',9.76],['pas',9.92]],['s',['ta',10.06],['voix',10.2]]]},
 {k:'c',y:1190,w:[['ou',11.27],['que',11.38],['tu',11.5],['ne',11.62],['sais',11.72],['simplement',11.86],['pas',12.18]],out:12.44},
 {k:'L',y:1200,x:180,out:13.39,lines:[['x',['comment',12.44]],['m',['te',12.66]],['s',['présenter',12.84]]]},
 {k:'L',y:1200,x:170,out:15.86,lines:[['S',['aujourd’hui',15.07]]]},
 {k:'c',y:1190,w:[['tu',15.86],['peux',15.96],['créer',16.08]],out:16.3},
 {k:'L',y:1530,x:150,out:17.6,lines:[['m',['un',16.3]],['b',['personnage',16.46]],['s',['virtuel',16.88]]]},
 {k:'L',y:1530,x:150,out:18.8667,lines:[['x',['ultra',17.62]],['s',['réaliste',17.94]]]},
 {k:'L',y:1200,x:200,out:19.76,lines:[['m',['qui',18.9],['présente',19.06]],['s',['tes',19.34],['produits',19.48]]]},
 {k:'L',y:1330,x:200,out:20.96,lines:[['m',['à',19.78]],['S',['ta',19.94],['place',20.08]]]},
 // produits
 {k:'c',y:1560,z:62,w:[['Il',21.7],['peut',21.8],['présenter',21.94]],out:22.32},
 {k:'L',y:1540,x:150,out:23.4,lines:[['m',['ton',22.32]],['s',['e-book',22.5]]]},
 {k:'L',y:1540,x:150,out:24.4,lines:[['m',['expliquer',23.43],['ta',23.84]],['s',['formation',24.0]]]},
 {k:'L',y:1200,x:200,out:25.4,lines:[['m',['ou',24.44],['mettre',24.8]],['s',['en',25.0],['valeur',25.18]]]},
 {k:'L',y:1540,x:150,out:26.8,lines:[['m',['tes',25.46]],['b',['différentes',25.64]],['s',['offres',26.04]]]},
 {k:'c',y:1190,w:[['avec',26.83],['un',27.04],['rendu',27.2]],out:27.7},
 {k:'L',y:1530,x:150,out:29.3667,lines:[['b',['incroyablement',27.77]],['s',['réaliste',28.48]]]},
 {k:'L',y:1180,x:210,out:30.2,lines:[['m',['Alors,',29.38]],['x',['pourquoi',29.64]]]},
 {k:'L',y:1190,x:180,out:31.0,lines:[['m',['te',30.2]],['b',['priver',30.26]],['s',['de',30.52],['la',30.6],['vidéo',30.7]]]},
 {k:'c',y:1190,w:[['si',31.0],['tu',31.18],['n’aimes',31.3],['pas',31.48]],out:31.6},
 {k:'L',y:1340,x:190,red:1,out:32.8,lines:[['m',['passer',31.62],['devant',31.86]],['s',['la',32.06],['caméra',32.18],['?',32.4]]]},
 {k:'L',y:1195,x:165,out:34.3,lines:[['m',['Rejoins',32.82]]]},
 {k:'L',y:1230,x:190,out:35.1,lines:[['m',['et',34.3]],['S',['apprends',34.42]]]},
 {k:'c',y:1230,w:[['à',35.1],['créer',35.22]],out:35.5},
 {k:'L',y:1560,x:150,out:37.0667,lines:[['m',['tes',35.52],['propres',35.68]],['S',['publicités',36.1]]]},
];
export const scenes=[[9.5,10.6333,'voix'],[16.3,18.8667,'avatars'],[21.6,24.4,'products'],[25.4,26.8,'products'],[27.7,29.3667,'avatars'],[31.6,32.8,'shatter'],[35.5,37.0667,'wall'],[37.0667,40,'end']];
export const behind=[{t:14.5,out:15.86,text:'POURTANT',y:385,z:138}];
export const icons=[];
export const brand={t:99,v:99,p:99,a:99};
export const tile={t:33.2,out:34.3,v:33.24,p:33.56,a:33.74};
export const finder=[4.5,6.4333];
export const fast=[[9.5,9.8],[10.3,10.6],[16.3,16.7],[16.8,17.2],[17.5,17.9],[21.6,22.0],[23.25,23.65],[25.4,26.0],[27.7,28.0],[28.35,28.75],[31.6,31.9],[32.22,32.8],[35.5,36.0],[37.06,37.65]];
