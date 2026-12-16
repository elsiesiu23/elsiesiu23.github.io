(() => {
  const deck = document.querySelector('.responses');
  const cards = [...deck.querySelectorAll('article')];
  const tiles = [...document.querySelectorAll('.tiles a')];
  const strip = deck.querySelector('.filmstrip');
  const viewer = document.querySelector('#main dialog');
  const preview = viewer.querySelector('img');
  const viewerBar = viewer.querySelector('.deck-controls');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let slideTrigger;

  // Each tile links to its own place in the presentation, even without JS.
  const thumbs = cards.map((card, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', (index + 1) + '. ' + card.querySelector('h3').textContent);
    const image = card.querySelector('img').cloneNode();
    image.alt = '';
    button.append(image);
    button.addEventListener('click', () => show(index));
    strip.append(button);
    return button;
  });

  function previewImage(link) {
    preview.alt = link.querySelector('img').alt;
    preview.src = link.href;
  }

  function show(index) {
    current = (index + cards.length) % cards.length;
    const card = cards[current];
    cards.forEach(item => { item.hidden = item !== card; });
    for (const tile of tiles) {
      if (tile.hash === '#' + card.id) tile.setAttribute('aria-current', 'true');
      else tile.removeAttribute('aria-current');
    }
    thumbs.forEach((button, i) => {
      if (i === current) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
    document.querySelectorAll('.deck-count').forEach(count => {
      count.textContent = String(current + 1).padStart(2, '0') + ' / ' + cards.length;
    });
    if (viewer.open && !viewerBar.hidden) previewImage(card.querySelector('a'));
  }

  function fromHash() {
    const index = cards.findIndex(card => '#' + card.id === location.hash);
    if (index !== -1) show(index);
  }

  deck.querySelector('.deck-controls').hidden = false;
  strip.hidden = false;
  deck.classList.add('enhanced');
  show(cards.findIndex(card => card.id === 'info'));
  fromHash();
  window.addEventListener('hashchange', fromHash);
  tiles.forEach(tile => {
    tile.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show(cards.findIndex(card => '#' + card.id === tile.hash));
      const grid = tile.parentElement;
      if (deck.getBoundingClientRect().top > innerHeight - 210 && grid.getBoundingClientRect().top > 100) {
        grid.scrollIntoView({block: 'start'});
      }
    });
  });

  for (const region of [deck, viewer]) {
    region.querySelectorAll('[data-step]').forEach(button => {
      button.addEventListener('click', () => show(current + Number(button.dataset.step)));
    });
    region.addEventListener('keydown', event => {
      if ((region === viewer && viewerBar.hidden) || event.altKey || event.metaKey || event.ctrlKey) return;
      const targets = {ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: cards.length - 1};
      if (!Object.hasOwn(targets, event.key)) return;
      event.preventDefault();
      const focusInCard = event.target.closest('article');
      show(targets[event.key]);
      if (strip.contains(event.target)) thumbs[current].focus({preventScroll: true});
      if (focusInCard) cards[current].querySelector('a').focus({preventScroll: true});
    });
  }

  // A horizontal gesture changes slides. Vertical scrolling and pinch zoom stay native.
  for (const surface of [deck.querySelector('.deck-panels'), preview]) {
    let start;
    let swiped = false;
    surface.addEventListener('dragstart', event => event.preventDefault());
    surface.addEventListener('pointerdown', event => {
      swiped = false;
      if (event.button !== 0 || !event.isPrimary || (surface === preview && viewerBar.hidden)) return;
      start = event;
    });
    surface.addEventListener('pointercancel', () => { start = null; });
    surface.addEventListener('pointerup', event => {
      if (!start || event.pointerId !== start.pointerId) return;
      const x = event.clientX - start.clientX;
      const y = event.clientY - start.clientY;
      start = null;
      if (Math.abs(x) < 36 || Math.abs(x) < 1.4 * Math.abs(y)) return;
      swiped = true;
      show(current + (x < 0 ? 1 : -1));
    });
    surface.addEventListener('click', event => {
      if (swiped && event.detail) {
        event.preventDefault();
        event.stopPropagation();
      }
      swiped = false;
    }, true);
  }

  if (viewer.showModal) {
    document.querySelectorAll('.enlarge').forEach(link => {
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        slideTrigger = deck.contains(link);
        viewerBar.hidden = !slideTrigger;
        previewImage(link);
        viewer.showModal();
      });
    });
    viewer.addEventListener('click', event => {
      if (event.target === viewer) viewer.close();
    });
    viewer.addEventListener('close', () => {
      preview.removeAttribute('src');
      if (slideTrigger) cards[current].querySelector('a').focus({preventScroll: true});
    });
  }

  // YouTube is only contacted once the visitor presses play.
  const poster = document.querySelector('.video-poster');
  poster.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const player = document.createElement('iframe');
    player.title = 'GWIN 2024 Day Camp';
    player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    player.allowFullscreen = true;
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    player.src = 'https://www.youtube-nocookie.com/embed/' + new URL(poster.href).searchParams.get('v') + '?autoplay=1&playsinline=1&rel=0';
    const direct = poster.cloneNode(false);
    direct.removeAttribute('aria-label');
    direct.className = 'jump-time';
    direct.textContent = 'Watch on YouTube ↗';
    poster.closest('figure').querySelector('figcaption').append(direct);
    poster.replaceWith(player);
    player.focus({preventScroll: true});
  });

  // Suppress native image actions here while keeping the sticker's pointer gestures.
  const portrait = document.querySelector('.portrait');
  for (const type of ['dragstart', 'contextmenu']) {
    portrait.addEventListener(type, event => event.preventDefault());
  }

  const bunny = portrait.querySelector('.rabbit');
  bunny.disabled = false;
  document.querySelector('#rabbit-hint').hidden = false;
  let drag;
  let timer;
  let moved = false;

  function home() {
    clearTimeout(timer);
    drag = null;
    bunny.classList.remove('dragging');
    bunny.style.removeProperty('transform');
  }

  function move(x, y) {
    const angle = reducedMotion.matches ? 0 : Math.max(-17, Math.min(17, x / 8));
    bunny.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + angle + 'deg)';
  }

  bunny.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary || drag) return;
    clearTimeout(timer);
    // Retain the offset if the sticker is caught on its way back.
    const matrix = getComputedStyle(bunny).transform;
    const transform = matrix === 'none' ? {e: 0, f: 0} : new DOMMatrix(matrix);
    drag = {id: event.pointerId, x: event.clientX - transform.e, y: event.clientY - transform.f};
    moved = false;
    bunny.setPointerCapture(event.pointerId);
    bunny.classList.add('dragging');
    move(transform.e, transform.f);
  });
  bunny.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return;
    const x = event.clientX - drag.x;
    const y = event.clientY - drag.y;
    if (Math.hypot(x, y) > 5) moved = true;
    if (moved) move(x, y);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    bunny.addEventListener(type, event => {
      if (drag && event.pointerId === drag.id) home();
    });
  }
  // A tap, Enter or Space offers the same reveal without requiring a drag.
  bunny.addEventListener('click', event => {
    if (moved && event.detail) return;
    clearTimeout(timer);
    move(-bunny.offsetWidth * 1.04, -bunny.offsetHeight * .11);
    timer = setTimeout(home, 1700);
  });
  window.addEventListener('blur', home);
  bunny.addEventListener('keydown', event => { if (event.key === 'Escape') home(); });
})();
