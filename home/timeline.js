(() => {
  const byId = id => document.getElementById(id);
  const viewer = document.querySelector('#walk .viewer');
  const rail = viewer.querySelector('.rail');
  const track = rail.querySelector('.track');
  const cat = track.querySelector('.cat');
  const points = [...rail.querySelectorAll('.point')];
  const stories = [...viewer.querySelectorAll('.entry')];
  const last = points.length - 1;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = n => Math.max(0, Math.min(last, n));
  const extent = () => Math.max(0, viewer.scrollWidth - viewer.clientWidth);
  const scrollX = () => Math.min(extent(), Math.max(0, viewer.scrollLeft));
  const play = byId('play');
  const back = byId('back');
  const next = byId('next');
  const labels = points.map((point, i) => point.textContent + ' · ' + stories[i].querySelector('h3').textContent);
  let selected = -1, position = 0, target = null, writtenX = 0;
  let animation, hold, settle, idle, autoplay = false, drag = null, skipClick = false;

  function select(index) {
    if (index === selected) return;
    selected = index;
    points.forEach((point, i) => {
      point.classList.toggle('done', i < index);
      point.classList.toggle('current', i === index);
      stories[i].classList.toggle('current', i === index);
      if (i === index) point.setAttribute('aria-current', 'step');
      else point.removeAttribute('aria-current');
    });
    track.setAttribute('aria-valuenow', index + 1);
    track.setAttribute('aria-valuetext', labels[index]);
    byId('status').textContent = labels[index];
    back.disabled = index === 0;
    next.disabled = index === last;
  }
  function walk(on) {
    clearTimeout(idle);
    cat.classList.toggle('is-walking', on && !motion.matches);
  }
  function draw(value, moveViewer = true) {
    const n = clamp(value);
    if (Math.abs(n - position) > .0001) cat.classList.toggle('left', n < position);
    position = n;
    rail.style.setProperty('--pos', (n / last * 100) + '%');
    select(Math.round(n));
    if (moveViewer) {
      viewer.scrollLeft = extent() * n / last;
      writtenX = scrollX();
    }
  }
  function setTour(on) {
    clearTimeout(hold);
    if (autoplay === on) return;
    autoplay = on;
    play.innerHTML = on ? '<span aria-hidden="true">Ⅱ</span> Pause walk' : '<span aria-hidden="true">▶</span> Play walk';
  }
  function stop(tour = false) {
    cancelAnimationFrame(animation);
    clearTimeout(settle);
    target = null;
    if (!tour) setTour(false);
    walk(false);
  }
  function go(index, tour = false, snap = false) {
    stop(tour);
    const from = position;
    const to = target = clamp(index);
    const distance = Math.abs(to - from);
    const duration = motion.matches || distance < .002 ? 0 : snap ? 180 :
      Math.min(2400, Math.max(200, distance * (tour ? 1900 : 890)));
    const start = performance.now();
    function step(now) {
      const t = duration ? Math.max(0, Math.min(1, (now - start) / duration)) : 1;
      const ease = t * t * (3 - 2 * t);
      draw(from + (to - from) * (tour ? t : ease));
      if (t < 1) {
        animation = requestAnimationFrame(step);
        return;
      }
      walk(false);
      target = null;
      if (autoplay) {
        if (to === last) setTour(false);
        else hold = setTimeout(() => go(to + 1, true), 1200);
      }
    }
    walk(duration > 0);
    step(start);
  }
  function togglePlay() {
    if (autoplay) { stop(); return; }
    if (position >= last - .01) draw(0);
    setTour(true);
    go(Math.floor(position) + 1, true);
  }
  play.onclick = togglePlay;
  byId('go')?.addEventListener('click', () => { if (!autoplay && !motion.matches) togglePlay(); });
  back.onclick = () => go((target ?? selected) - 1);
  next.onclick = () => go((target ?? selected) + 1);
  points.forEach((point, i) => { point.onclick = () => go(i); });

  // Native horizontal scrolling drives the cat. Ignore echoes from our own animation.
  function followScroll() {
    const x = scrollX();
    if (Math.abs(x - writtenX) < .01 || !extent()) return;
    if (target !== null || autoplay) stop();
    writtenX = x;
    draw(x / extent() * last, false);
    walk(true);
    clearTimeout(settle);
    settle = setTimeout(() => go(Math.round(position), false, true), 170);
  }
  viewer.addEventListener('scroll', followScroll, {passive: true});
  viewer.addEventListener('wheel', e => {
    if (e.ctrlKey || !extent()) return;
    // Leave ordinary vertical scrolling and MacBook horizontal gestures native.
    const shiftWheel = e.shiftKey && !e.deltaX && e.deltaY;
    if (!shiftWheel && !e.deltaX) return;
    if (target !== null || autoplay) stop();
    if (shiftWheel && e.cancelable) {
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? viewer.clientWidth : 1;
      viewer.scrollLeft += e.deltaY * unit;
    }
  }, {passive: false});

  // On touchscreens the viewer pans natively, except when holding the cat itself.
  viewer.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    skipClick = false;
    stop();
    const onCat = cat.contains(e.target);
    if (!onCat && e.pointerType !== 'mouse') return;
    if (e.clientY - viewer.getBoundingClientRect().top >= viewer.clientHeight) return;
    drag = {id: e.pointerId, x: e.clientX, value: position, onCat, moved: false};
  });
  viewer.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id || !e.buttons) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved) {
      if (Math.abs(dx) < 5) return;
      stop();
      drag.moved = true;
      viewer.setPointerCapture(e.pointerId);
      viewer.classList.add('panning');
    }
    const step = drag.onCat ? Math.max(105, (rail.clientWidth - extent()) / last) : -extent() / last;
    if (!step) return;
    draw(drag.value + dx / step);
    walk(true);
    idle = setTimeout(() => walk(false), 120);
  });
  function release(e) {
    if (!drag || drag.id !== e.pointerId) return;
    if (e.type === 'lostpointercapture' && e.target !== viewer) return;
    if (drag.moved) {
      viewer.classList.remove('panning');
      skipClick = true;
      go(Math.round(position), false, true);
    }
    drag = null;
  }
  ['pointerup','pointercancel','lostpointercapture'].forEach(type => viewer.addEventListener(type, release));
  viewer.addEventListener('dragstart', e => e.preventDefault());
  viewer.addEventListener('click', e => {
    if (!skipClick || e.detail === 0) return;
    skipClick = false;
    e.preventDefault();
    e.stopPropagation();
  }, true);
  track.onclick = e => {
    if (cat.contains(e.target)) go(selected === last ? 0 : selected + 1);
    else go(Math.round((e.clientX - rail.getBoundingClientRect().left) * last / rail.clientWidth));
  };
  viewer.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const i = target ?? selected;
    const keys = {ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: last};
    if (!(e.key in keys)) return;
    e.preventDefault();
    if (e.target !== viewer && e.target !== track) track.focus({preventScroll: true});
    go(keys[e.key]);
  });
  viewer.addEventListener('focusin', e => {
    if (!e.target.matches(':focus-visible')) return;
    const entry = e.target.closest('.entry');
    const i = entry ? stories.indexOf(entry) : points.indexOf(e.target);
    if (i < 0) return;
    stop();
    draw(i);
  });
  window.addEventListener('resize', () => draw(position));
  document.addEventListener('visibilitychange', () => { if (document.hidden) { stop(); draw(selected); } });
  draw(0);
})();
