// İl sırası plaka-oyunu/engine.js ile aynı.
const cities=['Adana','Adıyaman','Afyonkarahisar','Ağrı','Amasya','Ankara','Antalya','Artvin','Aydın','Balıkesir','Bilecik','Bingöl','Bitlis','Bolu','Burdur','Bursa','Çanakkale','Çankırı','Çorum','Denizli','Diyarbakır','Edirne','Elazığ','Erzincan','Erzurum','Eskişehir','Gaziantep','Giresun','Gümüşhane','Hakkâri','Hatay','Isparta','Mersin','İstanbul','İzmir','Kars','Kastamonu','Kayseri','Kırklareli','Kırşehir','Kocaeli','Konya','Kütahya','Malatya','Manisa','Kahramanmaraş','Mardin','Muğla','Muş','Nevşehir','Niğde','Ordu','Rize','Sakarya','Samsun','Siirt','Sinop','Sivas','Tekirdağ','Tokat','Trabzon','Tunceli','Şanlıurfa','Uşak','Van','Yozgat','Zonguldak','Aksaray','Bayburt','Karaman','Kırıkkale','Batman','Şırnak','Bartın','Ardahan','Iğdır','Yalova','Karabük','Kilis','Osmaniye','Düzce'];
const code=i=>String(i+1).padStart(2,'0');
function shuffle(list){
 for(let i=list.length-1;i>0;i--){
  const j=crypto.getRandomValues(new Uint32Array(1))[0]%(i+1);
  [list[i],list[j]]=[list[j],list[i]]
 }
 return list
}
export function startQuiz(b){
 const ids=cities.map((_,i)=>i);
 b.moves=[[],[]];
 b.questions=shuffle(ids.slice()).slice(0,10).map((id,i)=>{
  const options=shuffle([id,...shuffle(ids.filter(n=>n!==id)).slice(0,3)]);
  return {prompt:i%2?cities[id]:code(id),choices:options.map(n=>i%2?code(n):cities[n]),answer:options.indexOf(id)}
 })
}
function correct(b,i,k){return b.questions[k].answer===b.moves[i][k]}
export function answer(b,i,n,rev){
 const m=b.moves[i];
 if(rev!==m.length||rev>=10||!Number.isInteger(n)||n<0||n>3)return false;
 m.push(n);
 if(b.moves.every(x=>x.length===10))b.phase='done';
 return true
}
export function quizView(b,i){
 const m=b.moves[i],k=m.length,q=b.questions[k],other=b.moves[1-i];
 const points=j=>b.moves[j].filter((_,t)=>correct(b,j,t)).length;
 const reveal=t=>{const a=b.questions[t];return {prompt:a.prompt,solution:a.choices[a.answer],pick:a.choices[m[t]],ok:correct(b,i,t)}};
 const view={k,progress:other.length,score:points(i),last:k?reveal(k-1):null};
 if(q)view.question={prompt:q.prompt,choices:q.choices};
 if(b.phase==='done'){view.opponent=points(1-i);view.review=b.questions.map((_,t)=>reveal(t))}
 return view
}
