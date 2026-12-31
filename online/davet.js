'use strict';
// Oda kurulunca kod WhatsApp'a tek dokunuşla gider. app.js'e dokunmaz: kod ve "Daveti gönder" düğmesi çizilince
// yanına bağlantı koyar. app.js içinde .code ya da [data-op=copy] değişirse burası sessizce boş kalır.
(()=>{
const oyunAdi={kutu:'Kutu Kapışması',mac:'Mahalle Maçı',fener:'Fener ve Poyraz',plaka:'Plaka Kapışması',satranc:'satranç',tavla:'tavla',mangala:'mangala',okey:'okey'};
const alan=document.getElementById('game');if(!alan)return;
function koy(){
 const kod=alan.querySelector('.code')?.textContent.trim(),dugme=alan.querySelector('[data-op=copy]');
 if(!dugme||!/^\d{6}$/.test(kod||'')||alan.querySelector('.wp'))return;
 const oyun=document.body.dataset.oyun,adres=location.origin+'/online/'+(oyunAdi[oyun]?'?oyun='+oyun:'')+'#'+kod;
 const a=document.createElement('a');a.className='wp';
 a.href='https://wa.me/?text='+encodeURIComponent('Gel '+(oyunAdi[oyun]||'oyun')+' oynayalım. Oda kodu: '+kod+'\n'+adres);
 // Telefonda aynı sekmede kalır ki WhatsApp açılınca oda sayfası geride beklesin.
 if(matchMedia('(pointer:fine)').matches){a.target='_blank'}
 a.rel='noopener';
 a.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.300-4.200A8.300 8.300 0 1 1 8.500 18.900z"/><path d="M8.500 11.500h7M8.500 8.500h4.500"/></svg><span>WhatsApp’tan gönder</span>';
 dugme.before(a);dugme.classList.remove('gold')
}
new MutationObserver(koy).observe(alan,{childList:true,subtree:true});koy()
})();
