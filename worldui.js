// The pop-ups shared by the 3D worlds (waterland.html, grassland.html):
//  - a pop-up card for clues
//  - a "cause of death" pop-up: one thing (a fishing net, an arrow...) listing every animal it helped wipe out;
//    picking one tells how, and counts as finding that animal's cause of death
//  - an animal's page opened on top of the world, which stays behind it, dimmed and darkened
// Needs found.js and questions.js loaded first.
//
//   WorldUI.init('Waterland')
//   WorldUI.show(html)            open the pop-up with this content
//   WorldUI.causeList(cause)      open a cause-of-death pop-up (see NETS in waterland.html)
//   WorldUI.progress(id)          "Baiji answers found: 2 / 4" line for a pop-up
//   WorldUI.isBusy()              true while a pop-up or an animal page is open
window.WorldUI = (() => {
  let place = '', popup, body, view, current = null;

  const css = `
    canvas { transition: filter 0.6s ease, opacity 0.6s ease; }
    canvas.clickable { cursor: pointer; }
    /* an animal's page open on top: the world stays, dimmed and darkened, behind it.
       --world-filter keeps a world's own look (the grassland is drained of color) */
    body.dimmed canvas { filter: var(--world-filter,) brightness(0.45) saturate(0.75); opacity: 0.6; }
    .back, .label, .hint { transition: opacity 0.4s; }
    body.dimmed .back, body.dimmed .label, body.dimmed .hint { opacity: 0; pointer-events: none; }
    #animalView { position: fixed; inset: 0; width: 100%; height: 100%; border: 0; z-index: 10;
      background: transparent; color-scheme: normal; opacity: 0; pointer-events: none; transition: opacity 0.4s; }
    body.dimmed #animalView { opacity: 1; pointer-events: auto; }

    #worldPop { width: min(92vw, 460px); max-height: 88vh; overflow-y: auto; padding: 0; border: 1.5px solid #1d1a16; border-radius: 10px;
      background: #f3ede1; color: #1d1a16; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); }
    #worldPop::backdrop { background: rgba(5, 15, 25, 0.55); }
    .pop { padding: 22px 24px 24px; position: relative; font-family: Georgia, serif; }
    .pop h2 { margin: 0 0 4px; font-size: 24px; padding-right: 24px; }
    .pop .sub { margin: 0 0 16px; font: 12px/1.5 ui-monospace, Menlo, Consolas, monospace; letter-spacing: 0.06em;
      text-transform: uppercase; color: #1f5fa8; }
    .pop p { margin: 0 0 14px; font-size: 16px; line-height: 1.55; }
    .pop ul { list-style: none; margin: 0; padding: 0; border-top: 1.5px solid #1d1a16; }
    .pop li { border-bottom: 1px solid rgba(29, 26, 22, 0.2); }
    .pop li button { width: 100%; display: flex; align-items: center; gap: 12px; padding: 11px 4px; border: 0; background: none;
      font: 17px Georgia, serif; color: inherit; text-align: left; cursor: pointer; }
    .pop li button:hover { background: rgba(29, 26, 22, 0.06); }
    .pop li .emoji { font-size: 24px; width: 30px; text-align: center; }
    .pop li .pic { width: 46px; height: 46px; object-fit: contain; flex: none; } /* an animal's skeleton drawing in a list */
    .pop li .go { margin-left: auto; font: 12px ui-monospace, Menlo, Consolas, monospace; color: #6b6257; white-space: nowrap; }
    .pop li .go.done { color: #3f7a3a; }
    .pop .congrats { padding: 12px 14px; border-radius: 8px; background: #e2efd9; border: 1.5px solid #3f7a3a; color: #234a20; font-weight: 600; }
    .pop .actions { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 18px; }
    .pop .btn { padding: 8px 12px; font: 600 13px ui-monospace, Menlo, Consolas, monospace; color: #1d1a16; text-decoration: none;
      background: #fffaf0; border: 1.5px solid #1d1a16; border-radius: 6px; cursor: pointer; }
    .pop .btn:hover, .pop .btn.primary { background: #1d1a16; color: #f3ede1; }
    .pop .btn.primary:hover { background: #3f7a3a; border-color: #3f7a3a; }
    .pop .answer { margin: 0 0 14px; padding: 10px 14px; border-left: 4px solid #1f5fa8; background: #fffaf0; }
    .pop .answer b { display: block; font: 11px ui-monospace, Menlo, Consolas, monospace; text-transform: uppercase;
      letter-spacing: 0.06em; color: #1f5fa8; margin-bottom: 2px; }
    .pop .progress { margin: 12px 0 0; font: 12px ui-monospace, Menlo, Consolas, monospace; color: #6b6257; }
    .pop .close { position: absolute; top: 10px; right: 12px; border: 0; background: none; font-size: 22px; cursor: pointer; color: #6b6257; }
  `;

  function init(placeName) {
    place = placeName;
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
    document.body.insertAdjacentHTML('beforeend',
      '<dialog id="worldPop"><div class="pop"></div></dialog>' +
      '<iframe id="animalView" title="Animal page" allowtransparency="true"></iframe>');
    popup = document.getElementById('worldPop');
    body = popup.querySelector('.pop');
    view = document.getElementById('animalView');

    body.addEventListener('click', e => {
      const link = e.target.closest('a[data-open]');
      if (link) { e.preventDefault(); openAnimal(link.dataset.open); return; }
      const t = e.target.closest('button');
      if (!t) return;
      if (t.dataset.animal) showVictim(t.dataset.animal);
      else if ('back' in t.dataset) causeList(current);
      else if ('close' in t.dataset) popup.close();
    });
    popup.addEventListener('click', e => { if (e.target === popup) popup.close(); }); // click outside to close

    addEventListener('message', e => { if (e.data?.type === 'close-animal') closeAnimal(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('dimmed')) closeAnimal(); });
    // going home takes every answer found out here along
    const back = document.querySelector('.back');
    if (back) back.addEventListener('click', () => { back.href = Found.link('index.html#field'); });
  }

  function show(html) {
    body.innerHTML = '<button class="close" aria-label="Close" data-close>×</button>' + html;
    if (!popup.open) popup.showModal();
    body.scrollTop = 0;
  }

  function progress(id) {
    const a = QA.ANIMALS[id], p = QA.progress(id);
    const name = a.name.charAt(0).toUpperCase() + a.name.slice(1);
    return p.done
      ? `<p class="progress">All ${p.total} ${a.name} answers found! Go to its page to see it alive again.</p>`
      : `<p class="progress">${name} answers found: ${p.n} / ${p.total}.</p>`;
  }

  // an animal's skeleton drawing for a list (animalart.js), or nothing if the drawings aren't loaded
  function skeletonPic(id) {
    const name = window.AnimalArt && Object.keys(AnimalArt).find(n => QA.idOf(n) === id);
    return name ? `<img class="pic" src="${AnimalArt[name].skeleton}" alt="">` : '';
  }

  // cause = { title, sub, intro, verb ('How fishing nets played a part'), victims: [{ id, name, how }] }
  function causeList(cause) {
    current = cause;
    show(`
      <h2>${cause.title}</h2>
      <p class="sub">${cause.sub}</p>
      <p>${cause.intro}</p>
      <ul>${cause.victims.map(v => `<li><button data-animal="${v.id}">${skeletonPic(v.id)}${v.name}` +
        (Found.has(v.id, 'cause') ? '<span class="go done">found ✓</span>' : '<span class="go">learn →</span>') + '</button></li>').join('')}</ul>`);
  }

  function showVictim(id) {
    const v = current.victims.find(x => x.id === id);
    Found.add(id, 'cause'); // its page now shows the answer to "Cause of death?"
    show(`
      <h2>${v.name}</h2>
      <p class="sub">${current.verb}</p>
      <p>${v.how}</p>
      <p class="congrats">Congratulations! You found one of the causes of death for this animal.</p>
      ${progress(id)}
      <div class="actions">
        <a class="btn primary" href="${Found.link(id + '.html#cause')}" data-open="${id}.html">Go to the ${v.name} page →</a>
        <button class="btn" data-back>← Other animals</button>
      </div>`);
  }

  function openAnimal(page) {
    popup.close();
    view.src = Found.link(page) + '&overlay=' + encodeURIComponent(place); // carries every answer found so far
    view.onload = () => view.focus();
    document.body.classList.add('dimmed');
  }
  function closeAnimal() {
    document.body.classList.remove('dimmed');
    setTimeout(() => { if (!document.body.classList.contains('dimmed')) view.src = 'about:blank'; }, 450);
  }

  return {
    init, show, causeList, progress, openAnimal,
    close: () => popup.close(),
    isBusy: () => popup.open || document.body.classList.contains('dimmed'),
  };
})();
