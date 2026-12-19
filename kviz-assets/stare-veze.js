// Resolve only legacy menu URLs and only against the links actually on the page.
// The destination, game and language are independent of an arbitrary query value.
(() => {
  const params = new URLSearchParams(location.search);
  if (params.has('q') || params.has('shared')) return;
  const key = ['abc_topic','topic','mode'].find(k => params.get(k));
  if (!key) return;
  const link = [...document.querySelectorAll('a[data-entry]')].find(a =>
    a.dataset.entry === key + '=' + params.get(key) &&
    (document.body.hasAttribute('data-scroll-mode') || !a.closest('.kt-scroll')));
  if (!link) return;
  const target = new URL(link.href);
  for (const [k, v] of params) {
    if (!['mode', 'topic', 'abc_topic', '_fresh'].includes(k)) target.searchParams.append(k, v);
  }
  target.hash = location.hash;
  location.replace(target.href);
})();
