(function(root){'use strict';
// Explicit original Turkish orders. Each order has a fixed seed, finite move budget, and a replay-verified solution.
const rows=[
 ['Sabah lokumu',421337,14,[[0,8],[4,6]]],
 ['Okul çıkışı',517021,15,[[1,10],[2,5]]],
 ['Çayın yanına',330169,15,[[2,11],[0,6]]],
 ['Naneli ferahlık',908377,16,[[4,12],[5,7]]],
 ['Komşu teyzeler',625361,16,[[3,10],[1,9]]],
 ['Cumartesi kutusu',419777,17,[[5,11],[0,10]]],
 ['Kırmızı kurdele',731231,17,[[0,14],[3,10]]],
 ['Bademli lokum',592187,18,[[2,15],[0,10]]],
 ['Bayram ziyareti',961873,18,[[1,14],[4,12]]],
 ['Düğün hazırlığı',846113,19,[[5,13],[3,13]]],
 ['Üç renk kutu',256381,20,[[0,8],[2,8],[4,9]]],
 ['Çocukların hediyesi',302987,20,[[1,10],[3,9],[5,8]]],
 ['Çay bahçesi',415303,20,[[4,13],[2,12],[0,9]]],
 ['Terzi komşu',584039,21,[[5,12],[0,11],[3,10]]],
 ['Uzun akşam',803497,21,[[1,12],[2,10],[4,12]]],
 ['Kırk yıllık dükkân',155921,22,[[0,13],[3,12],[5,12]]],
 ['Pazar dönüşü',225431,22,[[2,14],[4,13],[1,12]]],
 ['Renkli sepet',721039,22,[[3,15],[0,13],[5,12]]],
 ['Mahalle şenliği',904889,23,[[4,15],[1,12],[0,14]]],
 ['İki aile ziyareti',302153,23,[[2,15],[3,14],[5,13]]],
 ['Lokum gecesi',633187,24,[[0,18],[2,15],[4,10]]],
 ['Şeker dolabı',742153,24,[[1,16],[5,14],[3,15]]],
 ['Kurban bayramı',893341,25,[[2,17],[4,15],[0,15]]],
 ['Söz masası',725967,25,[[5,17],[3,15],[1,15]]],
 ['Esnaf hediyesi',410309,25,[[0,17],[1,16],[2,14]]],
 ['Büyük sipariş',109481,26,[[3,17],[4,16],[5,15]]],
 ['Kış akşamı',195221,27,[[2,18],[0,16],[4,16]]],
 ['Renkli mahalle',674117,27,[[1,18],[5,16],[3,16]]],
 ['Şeker ustası',917387,28,[[4,18],[3,16],[0,18]]],
 ['Bayram sabahı',847781,30,[[0,18],[1,18],[2,16],[3,15]]]
];
const levels=rows.map(([name,seed,moves,goals],i)=>({id:i+1,name,seed,moves,goals:goals.map(([type,amount])=>({type,amount}))}));
root.SekerBolumler=levels;if(typeof module!=='undefined')module.exports=levels;
})(typeof window==='undefined'?globalThis:window);
