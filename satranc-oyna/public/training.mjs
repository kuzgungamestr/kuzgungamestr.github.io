import{Chess}from './vendor/chess.mjs';
export const themes={mateIn1:'Bir hamlede mat',mateIn2:'İki hamlede mat',fork:'Çatal',pin:'Açmaz',skewer:'Şiş',discoveredAttack:'Açarak saldırı',hangingPiece:'Savunmasız taş',endgame:'Oyun sonu',defensiveMove:'Savunma',sacrifice:'Feda'};
export const uci=m=>m.from+m.to+(m.promotion||'');
export function moveUci(g,m){if(!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(m))throw Error('Geçersiz hamle');return g.move({from:m.slice(0,2),to:m.slice(2,4),...(m[4]?{promotion:m[4]}:{})})}
export function puzzlePosition(p){const g=new Chess(p.fen);moveUci(g,p.moves[0]);return g}
export function validatePuzzle(p){try{const g=new Chess(p.fen);for(let m of p.moves)moveUci(g,m);return p.moves.length>=2&&Object.hasOwn(themes,p.theme)&&[0,1,2].includes(p.level)}catch{return false}}
export function puzzleTry(g,p,index,m){let copy=new Chess(g.fen()),played;try{played=copy.move(m)}catch{return{ok:false,legal:false}}let ok=uci(played)===p.moves[index]||p.theme==='mateIn1'&&copy.isCheckmate();return{ok,legal:true,played}}
export function choosePuzzle(rows,progress,{theme='all',level='all',exclude=null}={}){let choices=rows.filter(p=>(theme==='all'||p.theme===theme)&&(level==='all'||String(p.level)===String(level))&&p.id!==exclude);choices.sort((a,b)=>{let x=progress[a.id]||{},y=progress[b.id]||{};let rank=z=>z.missed&&!z.mastered?0:!z.attempts?1:2;return rank(x)-rank(y)||(x.last||0)-(y.last||0)||a.rating-b.rating});return choices[0]||null}
export function savePuzzleAttempt(progress,id,success,help=false,now=Date.now()){let old=progress[id]||{attempts:0,missed:0,solved:0};progress[id]={...old,attempts:old.attempts+1,missed:old.missed+(success&&!help?0:1),solved:old.solved+(success?1:0),mastered:success&&!help,last:now};return progress[id]}
export function progressSummary(rows,progress){let out={};for(const p of rows){let o=out[p.theme]??={solved:0,total:0,missed:0};o.total++;let h=progress[p.id];if(h?.mastered)o.solved++;if(h?.missed&&!h.mastered)o.missed++}return out}
export function puzzleExplanation(p,g,move){if(g.isCheckmate())return 'Şah mat: rakibin hiçbir yasal kurtuluşu kalmadı.';let names={p:'piyon',n:'at',b:'fil',r:'kale',q:'vezir',k:'şah'};let text=move.san+' hamlesi';if(move.captured)text+=' ile rakibin '+names[move.captured]+' taşını aldın';else if(g.isCheck())text+=' ile şaha tehdit oluşturdun';else text+=' doğru çözüm çizgisinde';return text+'. '+(themes[p.theme]||'Taktik')+' temasını tekrar dene.'}
export const openings=[
 {name:'İtalyan Açılışı',moves:['e4','e5','Nf3','Nc6','Bc4'],note:'Atı ve fili geliştir, f7 karesine baskı kur; sonraki amaç güvenli rok.'},
 {name:'İspanyol Açılışı',moves:['e4','e5','Nf3','Nc6','Bb5'],note:'c6 atına baskıyla e5 merkez piyonunu sorgula; gelişim ve rok önceliklidir.'},
 {name:'Sicilya Savunması',moves:['e4','c5'],note:'Siyah d4 merkez karesini yandan denetler; açık hatlar ve dengesiz oyun oluşabilir.'},
 {name:'Vezir Gambiti',moves:['d4','d5','c4'],note:'c piyonu ile siyahın merkezini zorla; amaç taş gelişimi ve merkez kontrolü.'},
 {name:'Caro-Kann',moves:['e4','c6','d4','d5'],note:'Siyah d5 ile merkezi sağlam tutar; açık tenli fili zincir dışında geliştirmek isteyebilir.'}
];
export const endings=[
 {name:'Kale ile mat',fen:'7k/8/5K2/8/8/8/8/R7 w - - 0 1',goal:'Rakibin şahını son sıraya sıkıştır; kaleyi şahın desteğiyle kullan.'},
 {name:'Vezir ile mat',fen:'7k/8/5K2/6Q1/8/8/8/8 w - - 0 1',goal:'Pat bırakmadan şahı köşede sınırla ve kendi şahınla destekle.'},
 {name:'Şah ve piyon',fen:'8/4k3/8/4P3/4K3/8/8/8 w - - 0 1',goal:'Karşı karşıya şahlar ve kritik kareleri düşün. Her konum kazanılmaz.'}
];
