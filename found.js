// Answers the visitor has found out in the 3D worlds (Waterland, ...), shared between pages.
// Kept in localStorage, and also carried along in links as ?found=..., because some browsers
// don't share storage between pages opened straight from files on your computer.
//
//   Found.get()                 -> { baiji: ['cause', 'habitat'], ... }
//   Found.has('baiji', 'cause') -> true / false
//   Found.add('baiji', 'cause')
//   Found.link('baiji.html')    -> 'baiji.html?found=...' (carries everything found so far)
window.Found = (() => {
  const KEY = 'foundAnswers';
  let found = {};

  const merge = from => {
    for (const animal in from) {
      if (!Array.isArray(from[animal])) continue;
      found[animal] = [...new Set([...(found[animal] || []), ...from[animal]])];
    }
  };
  try { merge(JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  try { merge(JSON.parse(new URLSearchParams(location.search).get('found') || '{}')); } catch (e) {}

  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(found)); } catch (e) {} };
  save();

  return {
    get: () => found,
    has: (animal, key) => (found[animal] || []).includes(key),
    count: animal => (found[animal] || []).length,
    add(animal, key) { merge({ [animal]: [key] }); save(); },
    link(url) {
      const [path, hash] = url.split('#');
      return `${path}?found=${encodeURIComponent(JSON.stringify(found))}${hash ? '#' + hash : ''}`;
    },
  };
})();
