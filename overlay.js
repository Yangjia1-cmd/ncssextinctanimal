// Lets an animal page open on top of wherever the visitor was (Waterland, ...) instead of replacing it.
// The world page loads this page in a full-screen frame with ?overlay=<place name>; here the page drops
// its own background so the dimmed world shows through, and its card gets a "back" button.
// Load it in <head> so the page never flashes its normal background.
(() => {
  const place = new URLSearchParams(location.search).get('overlay');
  if (place === null) return;
  document.documentElement.classList.add('overlay');

  const css = document.createElement('style');
  css.textContent = `
    html.overlay, html.overlay body { background: transparent; }
    html.overlay body { min-height: 100vh; display: grid; place-items: center; padding: 28px 14px; }
    html.overlay nav { display: none; }
    html.overlay main { position: relative; width: 100%; max-width: 960px; margin: 0; padding: 56px 32px 36px;
      background: rgba(243, 237, 225, 0.94); border: 1.5px solid #1d1a16; border-radius: 14px;
      box-shadow: 0 24px 80px rgba(0, 0, 0, 0.55); animation: overlay-in 0.5s cubic-bezier(.2, 1.2, .4, 1); }
    @keyframes overlay-in { from { opacity: 0; transform: translateY(24px) scale(0.97); } }
    .overlay-close { position: absolute; top: 14px; left: 16px; padding: 6px 10px; cursor: pointer;
      font: 13px ui-monospace, Menlo, Consolas, monospace; color: #1d1a16;
      background: #fffaf0; border: 1.5px solid #1d1a16; border-radius: 6px; }
    .overlay-close:hover { background: #1d1a16; color: #f3ede1; }
  `;
  document.head.appendChild(css);

  const close = () => parent.postMessage({ type: 'close-animal' }, '*');
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  addEventListener('DOMContentLoaded', () => {
    const main = document.querySelector('main');
    const btn = document.createElement('button');
    btn.className = 'overlay-close';
    btn.textContent = `← Back to ${place || 'where you were'}`;
    btn.addEventListener('click', close);
    main.prepend(btn);
    // a click on the empty dimmed area around the card goes back too
    document.body.addEventListener('click', e => { if (e.target === document.body) close(); });
    // "Search Waterland" while in Waterland just means going back to it; another world opens in the whole window
    for (const search of document.querySelectorAll('.search[data-world]')) {
      if (search.dataset.world === place) {
        search.textContent = `Keep searching ${place} →`;
        search.addEventListener('click', e => { e.preventDefault(); close(); });
      } else {
        search.target = '_top';
      }
    }
  });
})();
