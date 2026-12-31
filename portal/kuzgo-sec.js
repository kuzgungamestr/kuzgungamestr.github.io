'use strict';
// arcade.js provides the translated catalogue, active tags and shuffle.
// Take URLs from rendered cards so online lobbies and English routes stay intact.
(() => {
  const triggers = document.querySelectorAll('.kuzgo-sec');
  const grid = document.getElementById('games');
  if (!grid || !triggers.length || !window.HTMLDialogElement || typeof games === 'undefined') return;
  const say = (tr, en) => english ? en : tr;
  const panel = document.createElement('dialog');
  panel.className = 'kuzgo-secim';
  panel.setAttribute('aria-labelledby','secim-ad');
  panel.setAttribute('aria-describedby','secim-not');
  panel.innerHTML = '<button type="button" class="kapat">×</button><img alt=""><h2 id="secim-ad" tabindex="-1"></h2><p id="secim-not"></p><div></div>';
  document.body.append(panel);
  const close = panel.querySelector('.kapat');
  const title = panel.querySelector('h2');
  const choices = panel.querySelector('div');
  close.setAttribute('aria-label', say('Kapat','Close'));
  close.onclick = () => panel.close();
  const moods = [
    [say('Arkadaşımla oynayacağım','Play with a friend'), ['İki kişilik']],
    [say('Biraz kafa yorayım','Solve a puzzle'), ['Kelime','Bulmaca','Masa']],
    [say('Hızlı bir şey olsun','Test my reflexes'), ['Beceri','Yarış','Platform']],
    [say('Yarışmaya katılayım','Join a quiz'), ['Bilgi','Yarışma']],
    [say('Bir vardiya alayım','Try a simulation'), ['Simülasyon']]
  ];
  function show(heading, note, image) {
    title.textContent = heading;
    panel.querySelector('p').textContent = note;
    panel.querySelector('img').src = image;
    choices.replaceChildren();
    if (!panel.open) panel.showModal();
    title.focus({preventScroll:true});
    panel.scrollTop = 0;
  }
  function action(label, fn) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.onclick = fn;
    choices.append(button);
  }
  function suggest(list) {
    const deck = shuffle([...list]);
    let index = 0;
    function reveal() {
      const {game,link,image} = deck[index++ % deck.length];
      show(game.title + languageTag(game), game.desc, image);
      const play = document.createElement('a');
      play.href = link;
      play.textContent = say('Hemen oyna','Play now');
      play.onclick = () => panel.close();
      choices.append(play);
      if (deck.length > 1) action(say('Başka bir oyun göster','Show another game'),reveal);
      action(say('Seçimi değiştir','Pick again'),choose);
    }
    reveal();
  }
  function choose() {
    const list = [];
    for (const card of grid.querySelectorAll('.tile-wrap')) {
      const id = card.querySelector('[data-fav]')?.dataset.fav;
      const game = games.find(g => g.id === id && !g.archived);
      if (game) list.push({game,link:card.querySelector('a.tile').getAttribute('href'),
        image:card.querySelector('.art img')?.src || '/portal/brand/kuzgo-gamer.webp'});
    }
    if (!list.length) return;
    show(say('Bugün ne oynasak?', 'What shall we play?'),
      say(list.length + ' oyun arasından seçiyorum.', 'Choosing from your current results.'),
      '/portal/brand/kuzgo-gamer.webp');
    for (const [label,tags] of moods) {
      const pool = list.filter(({game:g}) => [g.cat,g.type,...(g.tags || [])].some(t => tags.includes(t)));
      if (pool.length) action(label, () => suggest(pool));
    }
    action(say('Bana sürpriz yap','Surprise me'), () => suggest(list));
  }
  function refresh() {
    for (const trigger of triggers) trigger.disabled = !grid.querySelector('.tile');
  }
  for (const trigger of triggers) {
    trigger.hidden = false;
    trigger.onclick = choose;
  }
  new MutationObserver(refresh).observe(grid,{childList:true});
  refresh();
})();
