// The four questions every animal asks, and their answers. Nothing is shown until the visitor finds it:
// each answer is hidden as a clue in one of the 3D worlds, and finding all four brings the animal back to life.
// Needs found.js loaded first.
//
// `clues` says where each answer is hidden, and `worlds` which 3D worlds hold its clues. Only answers listed
// there can be found right now; to hide a new clue, add it to a world (see CLUES in waterland.html) and list it here.
window.QA = (() => {
  const QUESTIONS = [
    { key: 'extinct',  q: 'When did it go extinct?', short: 'Extinct' },
    { key: 'lastSeen', q: 'When was it last seen?',  short: 'Last seen' },
    { key: 'cause',    q: 'Cause of death?',         short: 'Cause' },
    { key: 'habitat',  q: 'Where did it live?',      short: 'Habitat' },
  ];

  const ANIMALS = {
    xercesbluebutterfly: { name: 'Xerces blue butterfly', extinct: '~1943', lastSeen: '1941–1943', cause: 'Habitat loss as San Francisco grew',
      habitat: 'The coastal sand dunes of San Francisco, USA' },
    goldentoad: { name: 'golden toad', extinct: '2004 (declared)', lastSeen: '15 May 1989', cause: 'Chytrid fungus, climate change',
      habitat: 'The cloud forest of Monteverde, Costa Rica',
      worlds: ['grassland.html'], clues: { cause: 'the flies or the rainstorm in Grassland' } },
    bramblecaymelomys: { name: 'Bramble Cay melomys', extinct: '2016 (declared)', lastSeen: '2009', cause: 'Sea-level rise and storm surges',
      habitat: 'Bramble Cay, a tiny coral island in the Torres Strait, Australia',
      worlds: ['grassland.html'], clues: { cause: 'the rainstorm in Grassland' } },
    carolinaparakeet: { name: 'Carolina parakeet', extinct: '21 Feb 1918', lastSeen: '1910 (in the wild)', cause: 'Habitat loss, hunting',
      habitat: 'Forests and rivers of the eastern United States',
      worlds: ['grassland.html'], clues: { cause: 'an arrow in Grassland' } },
    passengerpigeon: { name: 'passenger pigeon', extinct: '1 Sep 1914', lastSeen: '1900 (in the wild)', cause: 'Mass hunting, deforestation',
      habitat: 'The eastern forests of North America',
      worlds: ['grassland.html'], clues: { cause: 'an arrow in Grassland' } },
    heathhen: { name: 'heath hen', extinct: '1932', lastSeen: '11 Mar 1932', cause: 'Hunting, habitat loss, disease',
      habitat: 'Heathlands of the US East Coast, last on Martha\'s Vineyard',
      worlds: ['grassland.html'], clues: { cause: 'an arrow, the wildfire or the flies in Grassland' } },
    laughingowl: { name: 'laughing owl', extinct: '1914', lastSeen: '1914 (found dead)', cause: 'Introduced stoats and cats',
      habitat: 'Rocky open country in New Zealand',
      worlds: ['grassland.html'], clues: { cause: 'a cage in Grassland' } },
    ivorybilledwoodpecker: { name: 'ivory-billed woodpecker', extinct: 'Not yet official', lastSeen: '1944', cause: 'Logging of old-growth forest',
      habitat: 'Old swamp forests of the southeastern US, and Cuba' },
    greatauk: { name: 'great auk', extinct: '3 Jun 1844', lastSeen: '1852 (unconfirmed)', cause: 'Hunting for feathers, meat and oil',
      habitat: 'The cold North Atlantic and its rocky islands',
      worlds: ['beach.html', 'grassland.html', 'waterland.html'],
      clues: { extinct: 'the calendar at Sand Burial', cause: 'an arrow in Grassland, or the oil spill or the old hunting pier in Waterland' } },
    dodo: { name: 'dodo', extinct: '~1681', lastSeen: '1662', cause: 'Hunting, invasive rats and pigs',
      habitat: 'The island of Mauritius, Indian Ocean',
      worlds: ['grassland.html'], clues: { cause: 'an arrow or a cage in Grassland' } },
    pintaislandtortoise: { name: 'Pinta Island tortoise', extinct: '24 Jun 2012', lastSeen: '24 Jun 2012', cause: 'Hunted by sailors, goats ate its food',
      habitat: 'Pinta Island in the Galápagos',
      worlds: ['grassland.html'], clues: { cause: 'an arrow or a cage in Grassland' } },
    baiji: { name: 'baiji', extinct: '2006 (declared functionally extinct)', lastSeen: '2002', cause: '🕸️ Fishing nets and hooks',
      habitat: 'The Yangtze River, China (fresh water)',
      also: { cause: 'Boat traffic, pollution and dams also played a part.' },
      worlds: ['waterland.html', 'beach.html'],
      clues: { extinct: 'a survey buoy in Waterland, or the calendar at Sand Burial', cause: 'a fishing net, a fishing buoy or an empty fish crate in Waterland' } },
    pyreneanibex: { name: 'Pyrenean ibex', extinct: '6 Jan 2000', lastSeen: '6 Jan 2000', cause: 'Hunting, competition with livestock',
      habitat: 'The Pyrenees mountains of Spain and France',
      worlds: ['grassland.html'], clues: { cause: 'an arrow or the fences in Grassland' } },
    quagga: { name: 'quagga', extinct: '12 Aug 1883', lastSeen: '12 Aug 1883 (Amsterdam zoo)', cause: 'Hunting for meat and hides',
      habitat: 'The dry plains of the Karoo, South Africa',
      worlds: ['grassland.html'], clues: { cause: 'an arrow or the fences in Grassland' } },
    thylacine: { name: 'thylacine', extinct: '7 Sep 1936', lastSeen: '1930 (in the wild)', cause: 'Bounty hunting, disease',
      habitat: 'Tasmania (long before, mainland Australia too)',
      worlds: ['grassland.html'], clues: { cause: 'an arrow, the fences or the flies in Grassland' } },
    japanesesealion: { name: 'Japanese sea lion', extinct: 'Late 1970s', lastSeen: '1974', cause: 'Hunting for oil and skins, and 🕸️ fishing nets',
      habitat: 'The coasts of Japan and Korea, around the Sea of Japan',
      worlds: ['beach.html', 'waterland.html', 'grassland.html'],
      clues: { extinct: 'the calendar at Sand Burial', cause: 'a fishing net, the oil spill, the old hunting pier or a fishing buoy in Waterland, or an arrow in Grassland' } },
    caribbeanmonkseal: { name: 'Caribbean monk seal', extinct: '2008 (declared)', lastSeen: '1952', cause: 'Hunting for oil',
      habitat: 'The Caribbean Sea and the Gulf of Mexico',
      worlds: ['beach.html', 'grassland.html', 'waterland.html'],
      clues: { extinct: 'the calendar at Sand Burial', cause: 'an arrow in Grassland, or the oil spill, the old hunting pier, a fishing buoy or an empty fish crate in Waterland' } },
    aurochs: { name: 'aurochs', extinct: '1627', lastSeen: '1627', cause: 'Hunting, habitat loss',
      habitat: 'Grasslands and open woods of Europe, Asia and North Africa',
      worlds: ['grassland.html'], clues: { cause: 'an arrow or the fences in Grassland' } },
    stellersseacow: { name: 'Steller\'s sea cow', extinct: '1768', lastSeen: '1768', cause: 'Hunting for meat',
      habitat: 'Shallow kelp waters of the Commander Islands, Bering Sea',
      worlds: ['beach.html', 'grassland.html', 'waterland.html'], clues: { extinct: 'the calendar at Sand Burial', cause: 'an arrow in Grassland, or the old hunting pier in Waterland' } },
    westernblackrhino: { name: 'western black rhino', extinct: '2011 (declared)', lastSeen: '2006', cause: 'Poaching for its horn',
      habitat: 'Savannas of central and western Africa',
      worlds: ['grassland.html'], clues: { cause: 'an arrow in Grassland' } },
  };

  // every animal's extinction date can be found on the calendar at Sand Burial
  const CALENDAR = 'the calendar at Sand Burial';
  for (const a of Object.values(ANIMALS)) {
    a.worlds = [...new Set(['beach.html', ...(a.worlds || [])])];
    a.clues = a.clues || {};
    if (!a.clues.extinct) a.clues.extinct = CALENDAR;
    else if (!a.clues.extinct.includes(CALENDAR)) a.clues.extinct += ', or ' + CALENDAR;
  }

  // every animal's "last seen" answer can be found by flashlight: water animals at Black Tide, the rest at Midnight Meadow
  const WATER_ANIMALS = ['baiji', 'caribbeanmonkseal', 'greatauk', 'japanesesealion', 'stellersseacow'];
  for (const [id, a] of Object.entries(ANIMALS)) {
    const dark = WATER_ANIMALS.includes(id) ? 'darkwater.html' : 'darkgrassland.html';
    a.worlds = [...new Set([...a.worlds, dark])];
    if (!a.clues.lastSeen) a.clues.lastSeen = `its eyes in the dark at ${dark === 'darkwater.html' ? 'Black Tide' : 'Midnight Meadow'}`;
  }

  // the land animals' "where did it live" answers: a note in a bottle, then their block dropped on The Lost Map
  for (const [id, a] of Object.entries(ANIMALS)) {
    if (WATER_ANIMALS.includes(id)) continue;
    a.worlds = [...new Set([...a.worlds, 'lostmap.html'])];
    if (!a.clues.habitat) a.clues.habitat = 'a note in a bottle at The Lost Map';
  }

  // 'Baiji (Yangtze River Dolphin)' -> 'baiji', the same as the animal's page name
  const idOf = name => name.split(' (')[0].toLowerCase().replace(/[^a-z]/g, '');
  const progress = id => {
    const n = QUESTIONS.filter(q => Found.has(id, q.key)).length;
    return { n, total: QUESTIONS.length, done: n === QUESTIONS.length };
  };
  // a world's name as people see it, from its page: 'waterland.html' -> 'Waterland'
  const WORLD_NAMES = { 'beach.html': 'Sand Burial', 'darkgrassland.html': 'Midnight Meadow', 'darkwater.html': 'Black Tide', 'lostmap.html': 'The Lost Map' };
  const placeName = file => WORLD_NAMES[file] || file.replace('.html', '').replace(/^./, c => c.toUpperCase());

  // the questions as <dt>/<dd> pairs: found answers get a tick, the rest stay locked with a hint
  function listHTML(id, fresh = []) {
    const a = ANIMALS[id] || {};
    return QUESTIONS.map(({ key, q }) => {
      const dt = `<dt${key === 'cause' ? ' id="cause"' : ''}>${q}</dt>`;
      if (Found.has(id, key)) {
        return dt + `<dd class="${fresh.includes(key) ? 'just-found' : ''}">${a[key]}<span class="tick">found ✓</span>` +
          (a.also?.[key] ? `<span class="also">${a.also[key]}</span>` : '') + '</dd>';
      }
      const where = a.clues?.[key];
      return dt + `<dd class="locked">${where ? `Not found yet. Hint: look for ${where}.` : 'Not found yet. This clue hasn\'t been hidden yet.'}</dd>`;
    }).join('');
  }

  // answers found since this page was last looked at, so they can glow once
  function freshAnswers(id) {
    let seen = [];
    try { seen = JSON.parse(sessionStorage.getItem('seen-' + id) || '[]'); } catch (e) {}
    const now = QUESTIONS.filter(q => Found.has(id, q.key)).map(q => q.key);
    try { sessionStorage.setItem('seen-' + id, JSON.stringify(now)); } catch (e) {}
    return now.filter(k => !seen.includes(k));
  }

  // Builds the whole question panel on an animal's own page (the light paper pages like dodo.html):
  // progress bar, the four questions, a link to go searching, and the "alive again" moment once all are found.
  function mount(id, el) {
    const a = ANIMALS[id];
    const { n, total, done } = progress(id);
    const css = document.createElement('style');
    css.textContent = `
      .quest { margin: 0 0 10px; font: 12px/1.6 ui-monospace, Menlo, Consolas, monospace; color: var(--muted); }
      .bar { height: 8px; margin: 0 0 22px; border-radius: 4px; background: rgba(29, 26, 22, 0.12); overflow: hidden; }
      .bar span { display: block; height: 100%; width: 0; background: #3f7a3a; transition: width 0.8s ease; }
      #questions dt { align-self: center; }
      dd.locked { color: var(--muted); font-style: italic; font-size: 15px; }
      dd.locked::before { content: '🔒 '; font-style: normal; }
      dd .also { display: block; font-size: 14px; color: var(--muted); }
      .tick { display: inline-block; margin-left: 6px; padding: 1px 6px; border-radius: 4px; font: 11px ui-monospace, Menlo, Consolas, monospace;
        text-transform: uppercase; letter-spacing: 0.05em; background: #e2efd9; border: 1px solid #3f7a3a; color: #234a20; vertical-align: 2px; }
      dd.just-found { animation: qa-glow 2.2s ease-out; }
      @keyframes qa-glow { from { background: #cfe8c4; } to { background: transparent; } }
      .search { display: inline-block; padding: 10px 14px; font: 600 13px ui-monospace, Menlo, Consolas, monospace;
        color: var(--paper); background: #1f4f7a; border: 1.5px solid var(--ink); border-radius: 6px; text-decoration: none; }
      .search:hover { background: var(--ink); }
      .searches { display: flex; flex-wrap: wrap; gap: 10px; margin: 0; }
      .no-clues { margin: 0; font: 12px/1.6 ui-monospace, Menlo, Consolas, monospace; color: var(--muted); }
      /* locked: a faded memory in the glass block */
      .art span, .art img { filter: grayscale(1); opacity: 0.45; transition: filter 1.2s, opacity 1.2s; }
      .art.drawn img { width: 74%; filter: none; opacity: 1; } /* the drawings are already a skeleton or alive: no fading needed */
      .lock { position: absolute; bottom: 4%; left: 0; right: 0; text-align: center; font: 12px ui-monospace, Menlo, Consolas, monospace;
        color: var(--muted); transition: opacity 0.8s; }
      /* alive: full color, and a bounce of life */
      body.alive .art span, body.alive .art img { filter: none; opacity: 1; animation: qa-alive 2.4s ease-in-out infinite; }
      @keyframes qa-alive { 0%, 100% { transform: translateY(0) scale(1); } 50% { transform: translateY(-8px) scale(1.05); } }
      body.alive .lock { opacity: 0; }
      .alive-msg { margin: 0 0 20px; padding: 14px 16px; border-radius: 8px; background: #e2efd9; border: 1.5px solid #3f7a3a;
        color: #234a20; font-size: 18px; }
      @media (prefers-reduced-motion: reduce) { body.alive .art span, body.alive .art img { animation: none; } }
    `;
    document.head.appendChild(css);

    // the hand-drawn picture (animalart.js + skeletons.js): its skeleton, or the living animal once every answer is found
    const artBox = document.querySelector('.art');
    const drawnName = window.AnimalArt && Object.keys(AnimalArt).find(n => idOf(n) === id);
    if (artBox && drawnName && window.Skeletons) {
      artBox.classList.add('drawn');
      artBox.innerHTML = `<img src="${Skeletons.url(drawnName)}" alt="${drawnName}${done ? '' : ', as a skeleton'}">`;
    }
    const stage = document.querySelector('.stage');
    if (stage && !stage.querySelector('.lock')) stage.insertAdjacentHTML('beforeend', `<div class="lock">🔒 Find all ${total} answers to bring it back</div>`);

    const search = a.worlds
      ? `<p class="searches">${a.worlds.map(w => `<a class="search" data-world="${placeName(w)}" href="${Found.link(w)}">Search ${placeName(w)} for clues →</a>`).join(' ')}</p>`
      : `<p class="no-clues">No clues for this animal have been hidden in the worlds yet.</p>`;
    el.innerHTML = `
      ${done ? `<p class="alive-msg">🎉 You found every answer. <b>The ${a.name} is alive again!</b></p>` : ''}
      <p class="quest">Answers found: <b>${n}</b> / ${total} · find them all to bring it back to life</p>
      <div class="bar"><span></span></div>
      <dl>${listHTML(id, freshAnswers(id))}</dl>
      ${done ? '' : search}`;
    requestAnimationFrame(() => requestAnimationFrame(() => { el.querySelector('.bar span').style.width = (n / total * 100) + '%'; }));
    if (done) setTimeout(() => document.body.classList.add('alive'), 400);
  }

  return { QUESTIONS, ANIMALS, idOf, progress, listHTML, freshAnswers, mount, placeName };
})();
