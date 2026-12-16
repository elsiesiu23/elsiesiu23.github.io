(() => {
  const tiles = [...document.querySelectorAll('.tiles a')];
  const panels = tiles.map(tile => document.querySelector(tile.hash));

  // The original links also work when scripting is unavailable.
  function select(index) {
    tiles.forEach((tile, i) => {
      panels[i].hidden = index !== i;
      if (index === i) tile.setAttribute('aria-current', 'true');
      else tile.removeAttribute('aria-current');
    });
  }

  function selectFromLocation() {
    const index = tiles.findIndex(tile => tile.hash === location.hash);
    if (index !== -1) select(index);
  }

  select(0);
  selectFromLocation();
  window.addEventListener('hashchange', selectFromLocation);
  tiles.forEach((tile, index) => {
    tile.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select(index);
      const top = document.querySelector('.tiles').getBoundingClientRect().top;
      if (panels[index].getBoundingClientRect().top > innerHeight - 120 && top > 100) {
        document.querySelector('.tiles').scrollIntoView({block: 'start'});
      }
    });
  });

  const viewer = document.querySelector('#main dialog');
  if (!viewer.showModal) return;
  const preview = viewer.querySelector('img');
  for (const link of document.querySelectorAll('.enlarge')) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      preview.alt = link.querySelector('img').alt;
      preview.src = link.href;
      viewer.showModal();
    });
  }
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => preview.removeAttribute('src'));
})();
