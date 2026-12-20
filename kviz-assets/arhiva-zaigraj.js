(() => {
  const script = document.currentScript;
  const game = script?.dataset.quiz;
  const labels = { 'izbaci-uljeza': 'Zaigraj Izbaci uljeza', procjena: 'Zaigraj Procjenu' };
  const article = document.querySelector('main article[id^="pitanje-"]');
  if (!article || !Object.hasOwn(labels, game) || document.getElementById('kt-arhiva-zaigraj')) return;

  const publicUrl = new URL(script.src).hostname.toLowerCase().endsWith('.github.io')
    ? '../kvizovi/' + game + '.html'
    : '../' + game;
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = new URL('arhiva-zaigraj.css', script.src).href;
  document.head.append(style);

  const section = document.createElement('p');
  section.id = 'kt-arhiva-zaigraj';
  const link = document.createElement('a');
  link.href = new URL(publicUrl, script.src).href;
  link.textContent = labels[game];
  section.append(link);
  article.after(section);
})();
