'use strict';

function initNavigation() {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');
  const mobile = matchMedia('(max-width: 800px)');

  function setOpen(open) {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }

  toggle.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
  mobile.addEventListener('change', () => setOpen(false));
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) setOpen(false);
  });
  document.addEventListener('focusin', event => {
    if (!nav.contains(event.target) && !toggle.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setOpen(false);
      toggle.focus();
    }
  });
}

function initPeekCards() {
  const bio = document.querySelector('.hero-bio');
  if (!bio) return;

  let active = null;
  let pinned = false;
  let timer;

  function position() {
    if (!active) return;
    const { trigger, card } = active;
    const line = Array.from(trigger.getClientRects()).at(-1);
    const box = bio.getBoundingClientRect();
    const left = Math.min(line.left - box.left, box.width - card.offsetWidth);
    card.style.left = Math.max(0, left) + 'px';
    card.style.top = (line.bottom - box.top + 8) + 'px';
  }

  function close() {
    clearTimeout(timer);
    if (!active) return;
    active.trigger.setAttribute('aria-expanded', 'false');
    active.card.classList.remove('open');
    active = null;
    pinned = false;
  }

  function leave() {
    if (!pinned) timer = setTimeout(close, 160);
  }

  for (const trigger of bio.querySelectorAll('.peek-trigger')) {
    const card = document.getElementById(trigger.getAttribute('aria-controls'));

    function show(pin) {
      clearTimeout(timer);
      if (active?.trigger !== trigger) {
        close();
        active = { trigger, card };
        trigger.setAttribute('aria-expanded', 'true');
        card.classList.add('open');
        position();
      }
      pinned = pin;
    }

    trigger.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' && !pinned) show(false);
    });
    trigger.addEventListener('pointerleave', leave);
    card.addEventListener('pointerenter', () => clearTimeout(timer));
    card.addEventListener('pointerleave', leave);
    trigger.addEventListener('click', event => {
      event.preventDefault();
      if (active?.trigger === trigger && pinned) close();
      else show(true);
    });
    trigger.addEventListener('keydown', event => {
      if (event.key === ' ') {
        event.preventDefault();
        trigger.click();
      }
    });
    card.addEventListener('focusout', event => {
      const to = event.relatedTarget;
      if (active?.trigger === trigger && to && !card.contains(to) && to !== trigger) close();
    });
  }

  document.addEventListener('pointerdown', event => {
    if (active && !active.trigger.contains(event.target) && !active.card.contains(event.target)) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') close();
  });
  new ResizeObserver(position).observe(bio);
}

function initNews() {
  const list = document.querySelector('.news-list');
  if (!list) return;

  const rows = Array.from(list.children);
  let previousYear;
  for (const row of rows) {
    const year = row.querySelector('.news-date').textContent.trim().slice(-4);
    if (previousYear && year !== previousYear) row.classList.add('year-start');
    previousYear = year;
  }

  const limit = Number(list.dataset.collapse);
  if (rows.length <= limit) return;

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'pill log-toggle';
  list.id = 'news-list';
  toggle.setAttribute('aria-controls', list.id);
  list.after(toggle);

  function measure() {
    const bottom = rows[limit - 1].getBoundingClientRect().bottom;
    list.style.setProperty('--log-height', (bottom - list.getBoundingClientRect().top) + 'px');
  }

  function collapse(collapsed) {
    list.classList.toggle('is-collapsed', collapsed);
    for (const row of rows.slice(limit)) row.inert = collapsed;
    toggle.setAttribute('aria-expanded', String(!collapsed));
    toggle.textContent = collapsed ? 'Show ' + (rows.length - limit) + ' earlier entries' : 'Collapse to recent';
  }

  measure();
  collapse(true);
  const observer = new ResizeObserver(measure);
  for (const row of rows.slice(0, limit)) observer.observe(row);
  toggle.addEventListener('click', () => {
    collapse(!list.classList.contains('is-collapsed'));
    if (toggle.getBoundingClientRect().top < 0) toggle.scrollIntoView({ block: 'nearest' });
  });
}

function initPublications() {
  for (const button of document.querySelectorAll('.pub-tldr')) {
    const abstract = document.getElementById(button.getAttribute('aria-controls'));
    button.addEventListener('click', () => {
      const open = abstract.classList.toggle('open');
      button.setAttribute('aria-expanded', String(open));
    });
  }

  const list = document.getElementById('pub-list');
  if (!list) return;

  const buttons = document.querySelectorAll('.seg button');
  const status = document.getElementById('pub-status');

  function setView(view) {
    list.dataset.view = view;
    for (const button of buttons) {
      const selected = button.dataset.view === view;
      button.setAttribute('aria-pressed', String(selected));
      if (selected) status.textContent = 'Showing ' + button.textContent.trim() + ' publications';
    }
  }

  function readHash() {
    setView(location.hash === '#all' ? 'all' : 'selected');
  }

  readHash();
  list.classList.add('is-ready');
  document.documentElement.classList.remove('js-all');
  window.addEventListener('hashchange', () => {
    if (!location.hash || location.hash === '#all') readHash();
  });

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const view = button.dataset.view;
      if (list.dataset.view === view) return;
      setView(view);
      const hash = view === 'all' ? '#all' : '';
      history.replaceState(null, '', location.pathname + location.search + hash);
    });
  }
}

function initPlaceholders() {
  const buttons = document.querySelectorAll('[data-placeholder-msg]');
  if (!buttons.length) return;

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  document.body.append(toast);

  let timer;
  for (const button of buttons) {
    button.addEventListener('click', () => {
      clearTimeout(timer);
      toast.textContent = button.dataset.placeholderMsg;
      toast.classList.add('visible');
      timer = setTimeout(() => {
        toast.classList.remove('visible');
        toast.textContent = '';
      }, 3200);
    });
  }
}

function initGallery() {
  const grid = document.querySelector('.photo-grid');
  if (!grid) return;

  const dialog = document.createElement('dialog');
  dialog.className = 'lightbox';
  dialog.setAttribute('aria-label', 'Photo viewer');
  dialog.innerHTML = '<button type="button" aria-label="Close">×</button><img alt=""><p></p>';
  document.body.append(dialog);
  const image = dialog.querySelector('img');
  const caption = dialog.querySelector('p');
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });

  // A one-pixel row lets each figure span its rendered height plus the gap.
  grid.classList.add('masonry');
  const observer = new ResizeObserver(entries => {
    for (const { target } of entries) {
      target.style.gridRowEnd = 'span ' + Math.ceil(target.getBoundingClientRect().height + 8);
    }
  });
  for (const figure of grid.querySelectorAll('.ph')) {
    observer.observe(figure);
    const photo = figure.querySelector('img');
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', photo.alt);
    photo.replaceWith(button);
    button.append(photo);
    button.addEventListener('click', () => {
      image.src = photo.src;
      image.alt = photo.alt;
      caption.textContent = figure.querySelector('figcaption').textContent;
      dialog.showModal();
    });
  }
}

initNavigation();
initPeekCards();
initNews();
initPublications();
initPlaceholders();
initGallery();
