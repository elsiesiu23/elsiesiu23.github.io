(() => {
  const board = document.getElementById('pinboard-canvas');
  const cards = [...board.querySelectorAll('.board-card')];
  const reset = document.getElementById('board-reset');
  const mobile = matchMedia('(max-width:740px)');
  const limit = (val, min, max) => Math.max(min, Math.min(max, val));
  function front(card) {
    cards.sort((a,b) => Number(a.style.zIndex) - Number(b.style.zIndex));
    cards.splice(cards.indexOf(card),1);
    cards.push(card);
    cards.forEach((item,i) => item.style.zIndex = i + 3);
  }
  function place(card, x, y) {
    // Leave room for the tilted corners, header and reset button when released.
    const slope = mobile.matches ? .036 : .065;
    const edge = card.offsetHeight * slope;
    const nearReset = x + card.offsetWidth + edge > reset.offsetLeft;
    const top = nearReset ? reset.offsetTop + reset.offsetHeight + card.offsetWidth * slope : 54;
    const bottom = board.clientHeight - card.offsetHeight - card.offsetWidth * slope - 29;
    card.style.left = limit(x,edge,board.clientWidth - card.offsetWidth - edge) + 'px';
    card.style.top = limit(y,top,bottom) + 'px';
  }
  cards.forEach(card => {
    let grip = null, moved = false;
    card.addEventListener('focus',() => front(card));
    card.addEventListener('dragstart',e => e.preventDefault());
    card.addEventListener('pointerdown',e => {
      if (!e.isPrimary || e.button !== 0) return;
      moved = false;
      grip = {id:e.pointerId,x:e.clientX,y:e.clientY,left:card.offsetLeft,top:card.offsetTop};
      front(card);
      card.setPointerCapture(e.pointerId);
    });
    function move(e) {
      if (grip?.id !== e.pointerId) return;
      const dx = e.clientX - grip.x, dy = e.clientY - grip.y;
      if (!moved && Math.hypot(dx,dy) < 6) return;
      moved = true;
      card.classList.add('is-dragging');
      place(card,grip.left + dx,grip.top + dy);
    }
    function end(e) {
      if (grip?.id !== e.pointerId) return;
      if (e.type === 'pointerup') move(e);
      grip = null;
      card.classList.remove('is-dragging');
    }
    card.addEventListener('pointermove',move);
    for (const event of ['pointerup','pointercancel','lostpointercapture']) card.addEventListener(event,end);
    card.addEventListener('click',e => {
      if (moved && (e.detail || e.pointerType)) e.preventDefault();
      moved = false;
    });
    card.addEventListener('keydown',e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const d = e.shiftKey ? 30 : 12;
      const step = {ArrowLeft:[-d,0],ArrowRight:[d,0],ArrowUp:[0,-d],ArrowDown:[0,d]}[e.key];
      if (!step) return;
      e.preventDefault();
      front(card);
      place(card,card.offsetLeft + step[0],card.offsetTop + step[1]);
    });
  });
  function restore() {
    cards.forEach(card => {
      card.style.left = '';
      card.style.top = '';
      card.style.zIndex = '';
    });
  }
  reset.addEventListener('click',restore);
  // Switch to the staggered phone layout cleanly on rotation.
  mobile.addEventListener('change',restore);
  window.addEventListener('resize',() => {
    for (const card of cards) if (card.style.left) place(card,card.offsetLeft,card.offsetTop);
  });
})();
