// The night search shared by darkgrassland.html and darkwater.html: answering "When was it last seen?"
//
// The world is dark. The cursor is a flashlight. Eyes glint faintly all over and blaze when the light hits
// them (eyeshine). Most belong to living animals: hold the light on a pair to see whose they are. The lost
// animal you chose in the field notebook is rare: its eyes come less often, glint more faintly and vanish
// sooner. Catch them and the moment of its last sighting plays out: a trail-camera flash, its glass block pops
// up in the light stamped "LAST SEEN" with the date, then it fades away into the dark, seen for the last time.
// Then the congratulations, with the story of that last sighting.
//
// Needs three.js (passed in), found.js, questions.js, skeletons.js and worldui.js (WorldUI.init called first).
//
//   const search = NightSearch.start({ THREE, scene, camera, renderer, place, animals, decoys, area, eyeY });
//   ...every frame: search.update(dt, t);
//
//   animals: [{ id, name (as in skeletons.js), emoji, record (one or two sentences about the last sighting) }]
//   decoys:  [{ emoji, name }]   living animals whose eyes you'll also find
//   area:    { x0, x1, z0, z1 } where eyes can appear
//   eyeY(x, z, t, decoy): how high a pair of eyes sits at that spot
//
// Options for a world that does things differently (darkwater.html uses all of these):
//   lightFrom: Vector3     where the light shines from (default: from the viewer, like a flashlight)
//   lightName: 'beam'      what the light is called in the messages (default 'flashlight')
//   showBeam: true         draw the shaft of light from lightFrom down to where it lands
//   avoid: [{ x, z, r }]   places eyes never appear (an island, say)
//   decoyTabs: true        catching a living animal opens a tab about it (decoys then need `about`), no emoji
//   moment: false          catching the lost animal goes straight to its tab, without the last-sighting moment
//   learnMore: true        its tab's button reads "Learn more about this animal" (it opens the animal's page,
//                          which has a button back to this world)
//   animals[].about        a few sentences about the lost animal, shown in its tab
window.NightSearch = (() => {
  const css = `
    #renderCanvas, canvas { cursor: crosshair; }
    .ns-bar { position: fixed; left: 50%; top: 16px; transform: translateX(-50%); display: flex; align-items: center; gap: 10px;
      max-width: calc(100vw - 32px); padding: 8px 10px 8px 14px; color: #f3ede1; background: rgba(10, 12, 18, 0.75);
      border: 1.5px solid rgba(243, 237, 225, 0.5); border-radius: 8px; font: 13px ui-monospace, Menlo, Consolas, monospace;
      transition: opacity 0.4s; z-index: 5; }
    .ns-bar b { font-family: Georgia, serif; font-size: 15px; font-weight: 600; }
    .ns-bar button { padding: 5px 9px; font: 600 12px ui-monospace, Menlo, Consolas, monospace; color: #111; background: #f3ede1;
      border: 0; border-radius: 5px; cursor: pointer; white-space: nowrap; }
    .ns-bar button:hover { background: #fff; }
    body.dimmed .ns-bar, body.dimmed .ns-toast { opacity: 0; pointer-events: none; }
    .ns-toast { position: fixed; left: 50%; bottom: 64px; transform: translate(-50%, 10px); max-width: calc(100vw - 32px);
      padding: 10px 14px; color: #f3ede1; background: rgba(10, 12, 18, 0.85); border-radius: 8px; font: 15px Georgia, serif;
      opacity: 0; pointer-events: none; transition: opacity 0.3s, transform 0.3s; z-index: 5; text-align: center; }
    .ns-toast.show { opacity: 1; transform: translate(-50%, 0); }
    .ns-ring { position: fixed; width: 54px; height: 54px; margin: -27px 0 0 -27px; border-radius: 50%; pointer-events: none; z-index: 4;
      background: conic-gradient(rgba(255, 236, 170, 0.95) calc(var(--p) * 1turn), rgba(255, 255, 255, 0.12) 0);
      -webkit-mask: radial-gradient(circle, transparent 21px, #000 22px); mask: radial-gradient(circle, transparent 21px, #000 22px);
      opacity: 0; transition: opacity 0.15s; }
    .ns-flash { position: fixed; inset: 0; background: #fff; pointer-events: none; z-index: 6; opacity: 0; }
    .ns-flash.go { animation: ns-flash 0.7s ease-out; }
    @keyframes ns-flash { 0% { opacity: 0.85; } 100% { opacity: 0; } }
    .ns-stamp { position: fixed; transform: translate(-50%, -100%); padding: 5px 9px; pointer-events: none; z-index: 4; white-space: nowrap;
      font: 700 14px ui-monospace, Menlo, Consolas, monospace; letter-spacing: 0.08em; color: #ffe9a8; background: rgba(0, 0, 0, 0.7);
      border: 1.5px solid #ffe9a8; border-radius: 4px; opacity: 0; transition: opacity 0.3s; }
    .ns-pop { position: fixed; font-size: 40px; pointer-events: none; z-index: 4; transform: translate(-50%, -50%);
      animation: ns-pop 1.6s ease-out forwards; }
    @keyframes ns-pop { 0% { opacity: 0; transform: translate(-50%, -30%) scale(0.6); } 20% { opacity: 1; transform: translate(-50%, -60%) scale(1); }
      100% { opacity: 0; transform: translate(-50%, -140%) scale(1); } }
  `;

  function start(o) {
    const { THREE, scene, camera, renderer, animals, decoys, area, eyeY } = o;
    const lightName = o.lightName || 'flashlight';
    const lightFrom = o.lightFrom || camera.position;
    const avoid = o.avoid || [];
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
    document.body.insertAdjacentHTML('beforeend', `
      <div class="ns-bar"><span id="nsWhat">🔦 Choose an animal to search for</span><button id="nsBook">📓 Field notebook</button></div>
      <div class="ns-toast" id="nsToast"></div>
      <div class="ns-ring" id="nsRing"></div>
      <div class="ns-flash" id="nsFlash"></div>
      <div class="ns-stamp" id="nsStamp"></div>`);
    const ui = { what: document.getElementById('nsWhat'), toast: document.getElementById('nsToast'), ring: document.getElementById('nsRing'),
                 flash: document.getElementById('nsFlash'), stamp: document.getElementById('nsStamp') };
    const rand = (a, b) => a + Math.random() * (b - a);
    let target = null;

    // ---------- the flashlight ----------
    const BEAM = 1.5; // meters across the middle of the beam, on the ground
    const flashlight = new THREE.SpotLight(0xfff1d0, 0, 60, 0.1, 0.55, 2);
    flashlight.position.copy(lightFrom);
    // a visible shaft of light from the lamp to where it lands, brightest at the lamp
    let shaft = null;
    if (o.showBeam) {
      const geo = new THREE.ConeGeometry(1, 1, 32, 1, true).translate(0, -0.5, 0); // point at the lamp, open end below
      shaft = new THREE.Mesh(geo, new THREE.ShaderMaterial({
        uniforms: { uStrength: { value: 0 } },
        vertexShader: 'varying float vAlong; void main() { vAlong = -position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform float uStrength; varying float vAlong; void main() { gl_FragColor = vec4(vec3(1.0, 0.95, 0.8) * uStrength * mix(0.5, 0.08, vAlong), 1.0); }',
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      }));
      shaft.frustumCulled = false;
      scene.add(shaft);
    }
    const shaftDir = new THREE.Vector3(), down = new THREE.Vector3(0, -1, 0);
    scene.add(flashlight, flashlight.target);
    const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
    const aim = new THREE.Vector3(), aimGoal = new THREE.Vector3();
    let aimOn = false;
    addEventListener('pointermove', e => {
      ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      aimOn = !!ray.ray.intersectPlane(ground, aimGoal);
    });
    document.documentElement.addEventListener('mouseleave', () => { aimOn = false; });
    addEventListener('pointerdown', e => { // on a touch screen, tapping moves the light there
      ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      aimOn = !!ray.ray.intersectPlane(ground, aimGoal);
    });

    // ---------- eyes ----------
    const glow = (() => {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const g = c.getContext('2d');
      const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(0.25, 'rgba(255,255,255,0.6)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
      return new THREE.CanvasTexture(c);
    })();
    const EYE_COLORS = [0xd8ff7a, 0xffd36b, 0xbfffd8, 0xffb070, 0xe9ffb0]; // the greens and golds of eyeshine
    const eyeGeo = new THREE.SphereGeometry(0.03, 10, 8);
    const pairs = Array.from({ length: 12 }, () => {
      const g = new THREE.Group();
      const color = new THREE.Color();
      const eyeMat = new THREE.MeshBasicMaterial({ color, transparent: true, toneMapped: false });
      const haloMat = new THREE.SpriteMaterial({ map: glow, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
      for (const s of [-1, 1]) {
        const eye = new THREE.Mesh(eyeGeo, eyeMat);
        eye.position.x = s * 0.055;
        const halo = new THREE.Sprite(haloMat);
        halo.scale.setScalar(0.22);
        halo.position.x = s * 0.055;
        g.add(eye, halo);
      }
      g.visible = false;
      scene.add(g);
      return { g, eyeMat, haloMat, color, live: false };
    });

    function spawnEyes(isTarget) {
      const p = pairs.find(q => !q.live);
      if (!p) return;
      let x, z;
      for (let tries = 0; tries < 30; tries++) {
        x = rand(area.x0, area.x1); z = rand(area.z0, area.z1);
        if (avoid.some(a => Math.hypot(a.x - x, a.z - z) < a.r)) continue;
        if (pairs.every(q => !q.live || Math.hypot(q.x - x, q.z - z) > 1.6)) break;
      }
      const decoy = isTarget ? null : decoys[Math.floor(Math.random() * decoys.length)];
      Object.assign(p, {
        live: true, x, z, isTarget, decoy, age: 0, hold: 0, caught: false, fade: 0,
        life: isTarget ? rand(2.6, 3.4) : rand(3, 6),     // the lost animal's eyes vanish sooner...
        dim: isTarget ? 0.1 : 0.22,                       // ...and glint more faintly
        blinkAt: rand(0.8, 2.5), y0: rand(0, 1),
      });
      p.color.setHex(EYE_COLORS[Math.floor(Math.random() * EYE_COLORS.length)]);
      p.g.rotation.y = rand(-0.4, 0.4);
      p.g.visible = true;
    }

    // ---------- the glass block that rises where the lost animal was found ----------
    const block = new THREE.Group();
    const boxGeo = new THREE.BoxGeometry(0.92, 0.92, 0.92);
    block.add(new THREE.Mesh(boxGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.25, side: THREE.BackSide, depthWrite: false })));
    const art = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, toneMapped: false, depthWrite: false }));
    art.scale.setScalar(0.72);
    block.add(art);
    block.add(new THREE.Mesh(boxGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.14, depthWrite: false, emissive: 0x334455 })));
    block.add(new THREE.LineSegments(new THREE.EdgesGeometry(boxGeo), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 })));
    const blockParts = block.children.map(o => ({ m: o.material, base: o.material.opacity })); // so it can fade away
    const blockLight = new THREE.PointLight(0xdde8ff, 0, 5, 2);
    block.add(blockLight);
    block.visible = false;
    scene.add(block);
    const BLOCK = { t: 0, on: false };
    const artTextures = {};

    // ---------- messages ----------
    let toastTimer = 0;
    function toast(text) {
      ui.toast.textContent = text;
      ui.toast.classList.add('show');
      toastTimer = 3.2;
    }
    const screenOf = v => { const p = v.clone().project(camera); return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight }; };
    function popEmoji(emoji, at) {
      const s = screenOf(at);
      const el = document.createElement('div');
      el.className = 'ns-pop';
      el.textContent = emoji;
      el.style.left = s.x + 'px'; el.style.top = s.y + 'px';
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1700);
    }

    function caughtDecoy(p) {
      if (o.decoyTabs) {
        const d = p.decoy, name = d.name.replace(/^an? /, '');
        WorldUI.show(`
          <h2>${d.emoji} ${name[0].toUpperCase() + name.slice(1)}</h2>
          <p class="sub">Still alive today</p>
          <p>${d.about}</p>
          <p>${target ? `This isn't the ${target.short}. Keep searching.` : 'Open the field notebook to choose an animal to search for.'}</p>
          <div class="actions">${target ? '<button class="btn primary" data-close>Keep searching</button>' : '<button class="btn primary" data-picker>Open the field notebook</button>'}</div>`);
        return;
      }
      popEmoji(p.decoy.emoji, p.g.position);
      toast(target
        ? `${p.decoy.emoji} Just ${p.decoy.name}, alive and well. Keep looking for the ${target.short}.`
        : `${p.decoy.emoji} ${p.decoy.name[0].toUpperCase() + p.decoy.name.slice(1)}. Open the field notebook to choose an animal to search for.`);
    }
    function caughtTarget(p) {
      const a = target;
      if (o.moment === false) {
        Found.add(a.id, 'lastSeen'); // its page now shows the answer to "When was it last seen?"
        target = null;
        ui.what.textContent = '🔦 Choose an animal to search for';
        showFound(a);
        return;
      }
      if (!artTextures[a.id]) {
        artTextures[a.id] = Skeletons.texture(THREE, a.name);
        artTextures[a.id].colorSpace = THREE.SRGBColorSpace;
      }
      art.material.map = artTextures[a.id];
      art.material.needsUpdate = true;
      block.position.set(p.x, eyeY(p.x, p.z, 0, null) - 0.2, p.z);
      Object.assign(BLOCK, { t: 0, on: true, x: p.x, z: p.z, animal: a, told: false });
      block.visible = true;
      Found.add(a.id, 'lastSeen'); // its page now shows the answer to "When was it last seen?"
      // a trail-camera flash, and the date stamped on the picture
      ui.flash.classList.remove('go'); void ui.flash.offsetWidth; ui.flash.classList.add('go');
      ui.stamp.textContent = `📷 LAST SEEN · ${QA.ANIMALS[a.id].lastSeen}`;
      target = null;
      ui.what.textContent = '🔦 Choose an animal to search for';
    }
    function showFound(a) {
        WorldUI.show(`
          <h2>${a.about ? a.emoji + ' ' + a.name : '🎉 Congratulations!'}</h2>
          <p class="sub">You found the last ${a.short}</p>
          ${a.about ? `<p>${a.about}</p>` : ''}
          <div class="answer"><b>When was it last seen?</b>${QA.ANIMALS[a.id].lastSeen}</div>
          <p>${a.record}</p>
          ${a.about ? `<p class="congrats">🎉 Congratulations! You found when the ${a.short} was last seen.</p>` : ''}
          ${WorldUI.progress(a.id)}
          <div class="actions">
            <a class="btn primary" href="${Found.link(a.id + '.html#questions')}" data-open="${a.id}.html">${o.learnMore ? 'Learn more about this animal →' : `Go to the ${a.short} page →`}</a>
            <button class="btn" data-picker>Search for another animal</button>
          </div>`);
    }

    // ---------- the field notebook ----------
    function showPicker() {
      WorldUI.show(`
        <h2>📓 Field notebook</h2>
        <p class="sub">Who are you searching for?</p>
        <p>Pick an animal, then sweep the ${lightName} through the dark. Eyes shine back when the light hits them. Hold the light on a pair
           to see whose they are. Most belong to animals still alive today. The one you're looking for is rare: its eyes are fainter and gone quickly.</p>
        <ul>${animals.map(a => `<li><button data-pick="${a.id}"><span class="emoji">${a.emoji}</span>${a.name}` +
          (Found.has(a.id, 'lastSeen') ? '<span class="go done">found ✓</span>' : '<span class="go">search →</span>') + '</button></li>').join('')}</ul>`);
    }
    function choose(id) {
      target = animals.find(a => a.id === id);
      target.short = target.name.split(' (')[0];
      ui.what.innerHTML = `🔦 Searching for: <b>${target.emoji} ${target.name}</b>`;
      nextTarget = rand(3, 5);
      toast(`Sweep the ${lightName} through the dark and look for eyes. The ${target.short}'s are faint and don't stay long.`);
    }
    document.getElementById('nsBook').addEventListener('click', showPicker);
    document.addEventListener('click', e => {
      const pick = e.target.closest('#worldPop [data-pick]');
      if (pick) { WorldUI.close(); choose(pick.dataset.pick); return; }
      if (e.target.closest('#worldPop [data-picker]')) showPicker();
    });
    if (!location.search.includes('nobook')) setTimeout(showPicker, 700); // open the notebook when you arrive (?nobook skips it, for testing)

    // ---------- every frame ----------
    let nextDecoy = 0.5, nextTarget = 4, lightOn = 0;
    function update(dt, t) {
      // the beam glides after the cursor
      if (aimOn) aim.lerp(aimGoal, Math.min(1, dt * 14));
      // the same brightness where it lands, however far the light is from the water
      lightOn += ((aimOn && !WorldUI.isBusy() ? 1 : 0) - lightOn) * Math.min(1, dt * 10);
      flashlight.intensity = lightOn * 4.3 * lightFrom.distanceToSquared(aim);
      flashlight.target.position.copy(aim);
      flashlight.angle = Math.atan(BEAM / lightFrom.distanceTo(aim));
      if (shaft) {
        shaftDir.subVectors(aim, lightFrom);
        const len = shaftDir.length();
        shaft.position.copy(lightFrom);
        shaft.quaternion.setFromUnitVectors(down, shaftDir.normalize());
        shaft.scale.set(BEAM, len, BEAM);
        shaft.material.uniforms.uStrength.value = lightOn;
      }

      nextDecoy -= dt;
      if (nextDecoy <= 0) { spawnEyes(false); nextDecoy = rand(0.7, 1.4); }
      if (target && !BLOCK.on) {
        nextTarget -= dt;
        if (nextTarget <= 0 && !pairs.some(p => p.live && p.isTarget)) { spawnEyes(true); nextTarget = rand(4, 7); }
      }

      let holding = null;
      for (const p of pairs) {
        if (!p.live) continue;
        p.age += dt;
        const y = eyeY(p.x, p.z, t, p.decoy) + Math.sin(t * 1.5 + p.y0 * 6) * 0.01;
        p.g.position.set(p.x, y, p.z);
        const lit = aimOn && !WorldUI.isBusy() && Math.hypot(aim.x - p.x, aim.z - p.z) < BEAM * 0.75;
        // hold the light on a pair to catch them
        if (lit && !p.caught && p.age < p.life) {
          p.hold += dt;
          if (!holding || p.hold > holding.hold) holding = p;
          if (p.hold >= 0.55) {
            p.caught = true;
            if (p.isTarget && target) caughtTarget(p); else if (p.decoy) caughtDecoy(p);
          }
        } else p.hold = Math.max(0, p.hold - dt * 2);
        // fade in, glint, blink now and then, then close and go
        const ending = p.caught || p.age > p.life;
        if (ending) p.fade += dt / 0.35;
        const appear = Math.min(1, p.age / 0.3) * (1 - Math.min(1, p.fade));
        const blink = (p.age % p.blinkAt) < 0.12 ? 0.1 : 1;
        const shine = (lit ? 1 : p.dim * (0.75 + 0.25 * Math.sin(t * 3 + p.y0 * 9))) * appear * blink;
        p.eyeMat.opacity = shine;
        p.haloMat.opacity = shine * (lit ? 0.9 : 0.6);
        p.g.scale.set(1, blink, 1);
        if (p.fade >= 1) { p.live = false; p.g.visible = false; }
      }

      // the catch ring fills around the pair you're holding the light on
      if (holding && !holding.caught) {
        const s = screenOf(holding.g.position);
        ui.ring.style.left = s.x + 'px'; ui.ring.style.top = s.y + 'px';
        ui.ring.style.setProperty('--p', Math.min(1, holding.hold / 0.55));
        ui.ring.style.opacity = 1;
      } else ui.ring.style.opacity = 0;

      // the last sighting: it pops up in the camera flash (0-0.5 s), stays in the light a moment (to 2.2 s),
      // then fades away into the dark (to 4 s). Then the congratulations.
      if (BLOCK.on) {
        BLOCK.t += dt;
        const T = BLOCK.t;
        const pop = Math.min(1, T / 0.5);
        const overshoot = 1 + Math.sin(pop * Math.PI) * 0.18;           // a springy pop
        const fade = 1 - THREE.MathUtils.smoothstep(T, 2.2, 4.0);      // 1 while seen, 0 once gone
        block.position.y = eyeY(BLOCK.x, BLOCK.z, t, null) - 0.2 + 0.75 * (1 - (1 - pop) * (1 - pop)) + (1 - fade) * 0.15;
        block.rotation.y = t * 0.4;
        block.scale.setScalar((0.3 + 0.7 * pop) * overshoot);
        for (const { m, base } of blockParts) m.opacity = base * fade;
        art.material.opacity = fade;
        blockLight.intensity = 3 * pop * fade;
        // the date stamp floats above it, and lingers a moment after it's gone
        const s = screenOf(block.position.clone().add(new THREE.Vector3(0, 0.75, 0)));
        ui.stamp.style.left = s.x + 'px'; ui.stamp.style.top = s.y + 'px';
        ui.stamp.style.opacity = T > 0.3 && T < 4.3 ? 1 : 0;
        if (T >= 4.4 && !BLOCK.told) {
          BLOCK.told = true;
          showFound(BLOCK.animal);
          BLOCK.on = false;
          block.visible = false;
          for (const { m, base } of blockParts) m.opacity = base;
          art.material.opacity = 1;
        }
      }

      if (toastTimer > 0) { toastTimer -= dt; if (toastTimer <= 0) ui.toast.classList.remove('show'); }
    }
    return { update, choose, aim, light: () => lightOn }; // light: how much the beam is on, 0-1
  }
  return { start };
})();
