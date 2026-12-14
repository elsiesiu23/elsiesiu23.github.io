(() => {
  function prepare(root) {
    if (root.hasAttribute('data-ready')) return;
    const controls = root.querySelector('.dd-compare-controls');
    const buttons = [...root.querySelectorAll('[data-dd-view]')];
    const pictures = [...root.querySelectorAll('[data-dd-shot]')];
    if (!controls || buttons.length !== 2 || pictures.length !== 2) return;
    if (!buttons.every((button, index) => button.dataset.ddView === pictures[index].dataset.ddShot)) return;

    function select(index) {
      buttons.forEach((button, i) => {
        button.setAttribute('aria-pressed', String(i === index));
        pictures[i].hidden = i !== index;
      });
    }

    buttons.forEach((button, index) => {
      button.addEventListener('click', () => select(index));
      button.addEventListener('keydown', event => {
        if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
        let next;
        if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = buttons.length - 1;
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') next = 1 - index;
        else return;
        event.preventDefault();
        select(next);
        buttons[next].focus();
      });
    });
    select(0);
    controls.hidden = false;
    root.setAttribute('data-ready', '');
  }

  function start() { document.querySelectorAll('[data-dd-compare]').forEach(prepare); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();

(() => {
  function initialiseSound() {
    const dock = document.querySelector('[data-dragon-sound-control]');
    if (!dock || !dock.hidden) return;
    const audio = dock.querySelector('audio');
    const button = dock.querySelector('button');
    const state = dock.querySelector('[data-sound-state]');
    const clue = dock.querySelector('[data-sound-clue]');
    const hint = dock.querySelector('.dd-sound-hint');
    const status = dock.querySelector('[role="status"]');
    let requested = false;
    let heard = false;
    let revision = 0;

    function display(active, error = false) {
      button.setAttribute('aria-pressed', String(active));
      state.textContent = active ? 'ON' : 'OFF';
      clue.textContent = error ? 'Try the music again' : 'Hear the game music';
      hint.hidden = !error && (active || heard);
      if (hint.hidden) button.removeAttribute('aria-describedby');
      else button.setAttribute('aria-describedby', hint.id);
      status.textContent = error ? 'The game music could not start. Try again.' : '';
    }
    function stop(reset = false) {
      revision++;
      requested = false;
      audio.pause();
      if (reset) {
        heard = false;
        if (audio.readyState > 0) audio.currentTime = 0;
      }
      display(false);
    }
    function playFailed() {
      requested = false;
      display(false, true);
    }
    audio.addEventListener('playing', () => {
      if (!requested) { audio.pause(); return; }
      heard = true;
      display(true);
    });
    audio.addEventListener('pause', () => {
      if (audio.paused && requested) {
        requested = false;
        display(false);
      }
    });
    audio.addEventListener('ended', () => stop());
    audio.addEventListener('error', () => { if (requested) playFailed(); });
    button.addEventListener('click', async () => {
      if (requested) { stop(); return; }
      const thisRequest = ++revision;
      requested = true;
      if (audio.error) audio.load();
      try {
        await audio.play();
        if (thisRequest === revision && requested && !audio.paused) {
          heard = true;
          display(true);
        }
      } catch {
        if (thisRequest === revision && requested) playFailed();
      }
    });
    window.addEventListener('pagehide', () => stop(true));
    window.addEventListener('pageshow', event => { if (event.persisted) stop(true); });
    document.documentElement.setAttribute('data-dragon-audio', '');
    dock.hidden = false;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialiseSound, { once: true });
  else initialiseSound();
})();
