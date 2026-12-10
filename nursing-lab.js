(() => {
  const lab = document.querySelector('[data-vision-lab]');
  if (!lab) return;
  const tabs = Array.from(lab.querySelectorAll('.nh-lab-switch [role="tab"]'));
  function activate(selected) {
    for (const tab of tabs) {
      const active = tab === selected;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
    }
  }
  function followFragment() {
    const tab = tabs.find(item => '#' + item.id === location.hash);
    if (tab) activate(tab);
  }
  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      activate(tab);
      history.replaceState(history.state, '', '#' + tab.id);
    });
    tab.addEventListener('keydown', event => {
      let next;
      switch (event.key) {
        case 'ArrowLeft':
        case 'ArrowRight': next = tabs.find(other => other !== tab); break;
        case 'Home': next = tabs[0]; break;
        case 'End': next = tabs[tabs.length - 1]; break;
        default: return;
      }
      event.preventDefault();
      next.focus();
      next.click();
    });
  }
  lab.hidden = false;
  followFragment();
  window.addEventListener('hashchange', followFragment);
})();


(() => {
  const profileNames = { a: 'Jo', b: 'Sam', c: 'Visitor' };
  const testLabels = {
    a2: 'Jo’s second portrait', b2: 'Sam’s second portrait',
    c2: 'An unfamiliar visitor', 'a-small': 'Jo’s reduced-size portrait'
  };
  function cosine(a, b) {
    let dot = 0, squareA = 0, squareB = 0;
    for (let i = 0; i < a.length; i++) {
      dot += a[i] * b[i];
      squareA += a[i] * a[i];
      squareB += b[i] * b[i];
    }
    return dot / Math.sqrt(squareA * squareB);
  }
  function prepare(root) {
    const lab = root.querySelector('[data-nf-lab]');
    if (!lab || !lab.hidden) return;
    let data;
    try { data = JSON.parse(root.querySelector('[data-nf-samples]').textContent); } catch { return; }
    const samples = new Map(data.samples.map(sample => [sample.id, sample]));
    const required = ['a1', 'b1', 'c1', ...Object.keys(testLabels)];
    if (!required.every(id => samples.get(id)?.embedding?.length === 128)) return;
    const enrol = lab.querySelector('[data-nf-enrol]');
    const duplicate = lab.querySelector('[data-nf-duplicate]');
    const probe = lab.querySelector('[data-nf-probe]');
    const box = lab.querySelector('[data-nf-box]');
    function render() {
      const id = lab.querySelector('[name="nf-view"]:checked').value;
      const sample = samples.get(id);
      const showVisitor = id === 'c2';
      const small = sample.faceBoxMinPx < 75;
      const sameReference = small && duplicate.checked;
      const profiles = { a: [samples.get('a1')], b: [samples.get('b1')] };
      if (sameReference) profiles.b.push(samples.get('a1'));
      if (showVisitor && enrol.checked) profiles.c = [samples.get('c1')];

      const rankings = Object.entries(profiles).map(([key, references]) => ({
        key, score: Math.max(...references.map(reference => cosine(sample.embedding, reference.embedding)))
      })).sort((a, b) => b.score - a.score);
      const best = rankings[0], gap = best.score - rankings[1].score;
      let outcome = 'match';
      let result = 'Matched to ' + profileNames[best.key];
      let reason = 'The highest similarity clears the 0.45 threshold for this size of face.';
      if (small) {
        if (best.score < .48 || gap < .10) {
          outcome = 'unavailable';
          result = 'Identity unavailable';
          reason = best.score < .48
            ? 'The highest similarity is below the 0.48 threshold for a small face.'
            : 'Both profiles contain the same closest reference. The lead is ' + gap.toFixed(3) + ', below the 0.10 minimum for a small face.';
        } else {
          reason = 'The best score clears 0.48 and leads the second profile by ' + gap.toFixed(3) + ', enough to identify this small face.';
        }
      } else if (best.score < .45) {
        outcome = 'unknown';
        result = 'Unknown';
        reason = 'Neither registered profile reaches 0.45. Enrol the visitor below to see how this same view scores with a saved reference.';
      } else if (showVisitor && enrol.checked) {
        result = 'Matched to the visitor';
        reason = 'The new front portrait clears 0.45 for this second view of the visitor.';
      }
      lab.dataset.outcome = outcome;
      probe.src = sample.image;
      probe.width = sample.width;
      probe.height = sample.height;
      probe.alt = testLabels[id] + ' with a frame marking the detected face';
      lab.querySelector('[data-nf-view-name]').textContent = testLabels[id];
      lab.querySelector('[data-nf-pixels]').textContent = 'Face box · ' + sample.faceBoxMinPx + ' px on its shorter side';
      const [x, y, width, height] = sample.faceBox;
      box.style.left = x * 100 / sample.width + '%';
      box.style.top = y * 100 / sample.height + '%';
      box.style.width = width * 100 / sample.width + '%';
      box.style.height = height * 100 / sample.height + '%';
      lab.querySelector('[data-nf-result]').textContent = result;
      lab.querySelector('[data-nf-reason]').textContent = reason;
      lab.querySelector('[data-nf-extra]').hidden = !sameReference;
      lab.querySelector('[data-nf-enrol-row]').hidden = !showVisitor;
      lab.querySelector('[data-nf-duplicate-row]').hidden = !small;
      lab.querySelectorAll('[data-nf-profile]').forEach(card => {
        const item = rankings.find(candidate => candidate.key === card.dataset.nfProfile);
        card.hidden = !item;
        if (item) card.querySelector('[data-nf-score]').textContent = item.score.toFixed(3);
      });
    }
    lab.addEventListener('change', event => {
      if (event.target.matches('[name="nf-view"]')) {
        duplicate.checked = true;
        enrol.checked = false;
      }
      render();
    });
    render();
    lab.hidden = false;
  }
  function init() { document.querySelectorAll('[data-nursing-face]').forEach(prepare); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();


(() => {
  function rgbToHsv(r, g, b) {
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const range = max - min;
    let hue = null;
    if (range) {
      if (max === r) hue = (g - b) / range;
      else if (max === g) hue = 2 + (b - r) / range;
      else hue = 4 + (r - g) / range;
      hue = Math.round((hue * 60 + 360) % 360) % 360;
    }
    return [hue, Math.round(max ? range * 100 / max : 0), Math.round(max * 100 / 255)];
  }

  function prepare(root) {
    if (root.hasAttribute('data-ready')) return;
    const one = query => root.querySelector(query);
    const canvas = one('canvas');
    const drawing = canvas.getContext('2d', { willReadFrequently: true });
    if (!drawing) return;
    const figures = Array.from(root.querySelectorAll('[data-nhcl-sample]'));
    const modes = Array.from(root.querySelectorAll('[data-nhcl-mode]'));
    const swatch = one('.nhcl-swatch');
    const pointer = one('.nhcl-cursor');
    const result = one('[data-nhcl-result]');
    const diet = one('.nhcl-diet');
    const fileInput = one('input[type=file]');
    let sample, pixels, x = 0, y = 0, version = 0, mode = 'default';

    function showResult() {
      one('.nhcl-modes').hidden = !sample;
      one('[data-nhcl-record-intro]').hidden = !sample;
      diet.hidden = !sample;
      modes.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.nhclMode === mode)));
      one('[data-nhcl-result-source]').textContent = sample
        ? sample.dataset.nhclSample + ' · ' + (mode === 'default' ? 'Default bands' : 'Classroom samples') : 'Your photo';
      result.textContent = sample ? sample.dataset[mode] : 'Pixel sampling only';
      const value = sample?.dataset[mode];
      const background = sample?.hasAttribute('data-background');
      let explanation = 'There is no recorded prototype test for a photo you choose here.';
      if (sample && value === 'Unavailable') {
        explanation = background ? 'The prototype left this background without a bowl colour.' : 'The prototype did not assign a colour to this bowl.';
      } else if (sample) {
        explanation = background ? 'A false positive. The tan mat received an orange bowl label.' : 'The recorded label matches the bowl in the photo.';
      }
      one('[data-nhcl-explanation]').textContent = explanation;
      let profile = 'This region has no confirmed bowl colour for comparison.';
      if (background) profile = 'This region is a mat. A coloured background cannot establish that someone is holding a bowl.';
      else if (value && value !== 'Unavailable') {
        const expected = one('select').value;
        profile = value === expected ? 'Colour match for this test profile.' : 'Check meal. The profile expects ' + expected.toLowerCase() + ', and the recorded bowl label is ' + value.toLowerCase() + '.';
      }
      one('[data-nhcl-diet-reading]').textContent = profile;
    }

    function samplePoint(nextX, nextY) {
      if (!pixels) return;
      x = Math.min(canvas.width - 1, Math.max(0, nextX));
      y = Math.min(canvas.height - 1, Math.max(0, nextY));
      const pos = (y * canvas.width + x) * 4;
      const [r, g, b] = pixels.subarray(pos, pos + 3);
      const [hue, saturation, value] = rgbToHsv(r, g, b);
      pointer.style.left = 100 * (x + .5) / canvas.width + '%';
      pointer.style.top = 100 * (y + .5) / canvas.height + '%';
      swatch.style.backgroundColor = 'rgb(' + [r, g, b].join(',') + ')';
      one('[data-nhcl-hsv]').textContent = 'Hue ' + (hue === null ? '—' : hue + '°') + ' · Sat ' + saturation + '% · Value ' + value + '%';
      one('[data-nhcl-rgb]').textContent = 'RGB ' + [r, g, b].join(', ') + ' · Pixel (' + x + ', ' + y + ')';
    }

    function loadImage(src) {
      return new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = src;
      });
    }

    async function display(source, figure, offlineCrop) {
      const request = ++version;
      try {
        const image = await loadImage(source);
        if (request !== version) return;
        const sx = offlineCrop === undefined ? 0 : offlineCrop * 154;
        const width = offlineCrop === undefined ? image.naturalWidth : 154;
        const height = offlineCrop === undefined ? image.naturalHeight : 84;
        const scale = Math.min(1, 1400 / Math.max(width, height));
        pixels = null;
        canvas.width = Math.max(1, Math.round(width * scale));
        canvas.height = Math.max(1, Math.round(height * scale));
        drawing.fillStyle = '#fff';
        drawing.fillRect(0, 0, canvas.width, canvas.height);
        drawing.drawImage(image, sx, 0, width, height, 0, 0, canvas.width, canvas.height);
        pixels = drawing.getImageData(0, 0, canvas.width, canvas.height).data;
        one('.nhcl-image').style.setProperty('--nhcl-ratio', String(canvas.width / canvas.height));
        sample = figure;
        figures.forEach(choice => choice.querySelector('button').setAttribute('aria-pressed', String(choice === sample)));
        canvas.setAttribute('aria-label', (sample?.dataset.nhclSample || 'Your photo') + ' pixel sampler');
        one('.nhcl-local').textContent = sample ? 'Photos stay in this browser tab.' : 'Sampling a display copy of your photo. It stays in this tab.';
        root.setAttribute('data-ready', '');
        pointer.hidden = false;
        samplePoint(Math.floor(canvas.width / 2), Math.floor(canvas.height / 2));
        showResult();
      } catch {
        if (request !== version) return;
        if (!pixels) {
          sample = figure;
          root.removeAttribute('data-ready');
          pointer.hidden = true;
          one('[data-nhcl-hsv]').textContent = 'Pixel reading unavailable';
          one('[data-nhcl-rgb]').textContent = '';
          showResult();
        }
        one('.nhcl-local').textContent = 'Image could not be sampled. Choose another test region or photo.';
      }
    }

    function choose(figure, index) {
      fileInput.value = '';
      if (location.protocol === 'file:') {
        // A local file URL cannot expose image pixels to canvas in some browsers.
        display(offlineAtlas, figure, index);
      } else {
        display(figure.querySelector('img').src, figure);
      }
    }

    figures.forEach((figure, index) => {
      const link = figure.querySelector('a');
      const image = link.querySelector('img');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'nhcl-choice';
      button.setAttribute('aria-pressed', 'false');
      image.alt = '';
      button.append(image, document.createTextNode(figure.dataset.nhclSample));
      button.addEventListener('click', () => choose(figure, index));
      link.replaceWith(button);
    });
    modes.forEach(button => button.addEventListener('click', () => {
      mode = button.dataset.nhclMode;
      showResult();
    }));
    one('select').addEventListener('change', showResult);
    canvas.addEventListener('click', event => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width && rect.height) samplePoint(
        Math.floor((event.clientX - rect.left) * canvas.width / rect.width),
        Math.floor((event.clientY - rect.top) * canvas.height / rect.height)
      );
    });
    canvas.addEventListener('keydown', event => {
      const step = event.shiftKey ? 10 : 1;
      const move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
      if (!move || event.ctrlKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      samplePoint(x + move[0], y + move[1]);
    });
    fileInput.addEventListener('change', async () => {
      const file = fileInput.files[0];
      if (!file) return;
      if (!['image/jpeg','image/png','image/webp','image/gif','image/avif','image/bmp'].includes(file.type) || file.size > 20 * 1024 * 1024) {
        one('.nhcl-local').textContent = 'Choose a JPEG, PNG, WebP, GIF, AVIF or BMP up to 20 MB.';
        return;
      }
      const url = URL.createObjectURL(file);
      try { await display(url, null); }
      finally { URL.revokeObjectURL(url); }
    });
    root.setAttribute('data-ready','');
    one('.nhcl-interactive').hidden = false;
    choose(figures[0], 0);
  }

  // Same three report crops as the WebPs, packed side by side for offline file previews.
  const offlineAtlas = 'data:image/webp;base64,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';
  function start() { document.querySelectorAll('[data-colour-lab]').forEach(prepare); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true});
  else start();
})();
