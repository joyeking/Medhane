/* ==========================================================================
   MEDHANE — shared behaviour
   Progressive enhancement only: every page works with JS disabled.
   ========================================================================== */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


  /* --- Blend family tabs -------------------- */
  document.querySelectorAll('[data-segment]').forEach((seg) => {
    const buttons = [...seg.querySelectorAll('button[role="tab"]')];
    const scope = document.getElementById(seg.dataset.segment);

    const select = (btn) => {
      buttons.forEach((b) => {
        b.setAttribute('aria-selected', String(b === btn));
        b.tabIndex = b === btn ? 0 : -1;
      });
      if (!scope) return;
      scope.querySelectorAll('[data-panel]').forEach((panel) => {
        panel.hidden = panel.dataset.panel !== btn.dataset.tab;
      });
    };

    seg.addEventListener('click', (e) => {
      const btn = e.target.closest('button[role="tab"]');
      if (btn) select(btn);
    });

    // Roving keyboard support across the tablist
    seg.addEventListener('keydown', (e) => {
      const i = buttons.indexOf(document.activeElement);
      if (i < 0) return;
      let next = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % buttons.length;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + buttons.length) % buttons.length;
      if (e.key === 'Home') next = 0;
      if (e.key === 'End') next = buttons.length - 1;
      if (next === null) return;
      e.preventDefault();
      buttons[next].focus();
      select(buttons[next]);
    });

    const revealLinkedPanel = () => {
      const target = document.getElementById(location.hash.slice(1));
      const panel = target?.closest('[data-panel]');
      if (!panel || !scope?.contains(panel)) return false;
      const button = buttons.find((tab) => tab.dataset.tab === panel.dataset.panel);
      if (!button) return false;
      select(button);
      target.scrollIntoView({ block: 'start', behavior: 'instant' });
      return true;
    };
    const initial = buttons.find((b) => b.getAttribute('aria-selected') === 'true') || buttons[0];
    if (!revealLinkedPanel() && initial) select(initial);
    window.addEventListener('hashchange', revealLinkedPanel);
  });


  /* --- Catalogue filters ------------------------------------------------ */
  const filters = document.querySelector('[data-filters]');
  if (filters) {
    const grid = document.getElementById(filters.dataset.filters);
    const empty = document.querySelector('[data-filter-empty]');
    const count = document.querySelector('[data-filter-count]');

    const apply = (key) => {
      let shown = 0;
      grid?.querySelectorAll('[data-tags]').forEach((card) => {
        const tags = card.dataset.tags.split(/\s+/);
        const match = key === 'all' || tags.includes(key);
        card.hidden = !match;
        if (match) shown++;
      });
      if (count) count.textContent = String(shown);
      if (empty) empty.hidden = shown !== 0;
    };

    filters.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      filters.querySelectorAll('button').forEach((b) =>
        b.setAttribute('aria-pressed', String(b === btn))
      );
      apply(btn.dataset.filter);
    });
  }

  /* --- Sort control ----------------------------------------------------- */
  const sort = document.querySelector('[data-sort]');
  if (sort && document.getElementById('catalogue')) {
    sort.addEventListener('change', () => {
      const grid = document.getElementById('catalogue');
      const cards = [...grid.querySelectorAll('[data-tags]')];
      const dir = sort.value === 'az' ? 1 : -1;
      cards
        .sort((a, b) =>
          dir * a.dataset.name.localeCompare(b.dataset.name, undefined, { sensitivity: 'base' })
        )
        .forEach((c) => grid.appendChild(c));
    });
  }

  /* --- Sample bag (held in sessionStorage) ------------------------------- */
  const BAG_KEY = 'medhane.bag';
  const readBag = () => {
    try {
      const items = JSON.parse(sessionStorage.getItem(BAG_KEY)) || {};
      return new Map(Object.entries(items).filter(([, quantity]) => Number.isSafeInteger(quantity) && quantity > 0));
    } catch {
      return new Map();
    }
  };
  let bag = readBag();
  const bagItems = document.querySelector('[data-bag-items]');
  const bagEmpty = document.querySelector('[data-bag-empty]');
  const bagStatus = document.querySelector('[data-bag-status]');
  const bagCount = document.querySelector('[data-bag-count]');
  const bagProducts = new Map(
    [...document.querySelectorAll('[data-add]')].map((button) => [
      button.dataset.add,
      button.dataset.bagLabel || button.closest('article')?.querySelector('.card__name')?.textContent.trim()
    ])
  );
  const bagFeedback = new WeakMap();
  const saveBag = () => {
    try { sessionStorage.setItem(BAG_KEY, JSON.stringify(Object.fromEntries(bag))); } catch { /* private mode */ }
  };
  const paintBag = () => {
    if (!bagItems) return;
    const selected = [...bag].filter(([id]) => bagProducts.has(id));
    const total = selected.reduce((sum, [, quantity]) => sum + quantity, 0);
    bagCount.textContent = total > 99 ? '99+' : String(total);
    bagCount.hidden = total === 0;
    bagItems.hidden = total === 0;
    bagEmpty.hidden = total > 0;
    bagItems.replaceChildren(...selected.map(([id, quantity]) => {
      const item = document.createElement('li');
      const description = document.createElement('span');
      const remove = document.createElement('button');
      const name = bagProducts.get(id);
      description.textContent = `${name} × ${quantity}`;
      remove.type = 'button';
      remove.className = 'btn btn--ghost btn--sm';
      remove.dataset.remove = id;
      remove.setAttribute('aria-label', `Remove ${name}`);
      remove.textContent = 'Remove';
      item.append(description, remove);
      return item;
    }));
  };

  bagItems?.addEventListener('click', (event) => {
    const remove = event.target.closest('[data-remove]');
    if (!remove) return;
    const index = [...bagItems.querySelectorAll('button')].indexOf(remove);
    const id = remove.dataset.remove;
    bag.delete(id);
    saveBag();
    paintBag();
    bagStatus.textContent = `Removed ${bagProducts.get(id)}.`;
    const remaining = bagItems.querySelectorAll('button');
    (remaining[index] || remaining[remaining.length - 1] || document.getElementById('bag-title')).focus();
  });
  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-add]');
    if (!button) return;
    event.preventDefault();
    const id = button.dataset.add;
    bag.set(id, (bag.get(id) || 0) + 1);
    saveBag();
    paintBag();
    if (bagStatus) bagStatus.textContent = `Added ${bagProducts.get(id)}. Quantity: ${bag.get(id)}.`;
    const label = button.querySelector('[data-add-label]');
    if (!label) return;
    const feedback = bagFeedback.get(label);
    const original = feedback?.original || label.textContent;
    clearTimeout(feedback?.timer);
    label.textContent = 'Added';
    const timer = setTimeout(() => {
      label.textContent = original;
      bagFeedback.delete(label);
    }, 1200);
    bagFeedback.set(label, { original, timer });
  });
  paintBag();
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    bag = readBag();
    paintBag();
  });

  /* --- Scroll reveal ---------------------------------------------------- */
  const revealables = document.querySelectorAll('[data-reveal]');
  if (revealables.length && !reduceMotion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.dataset.reveal = 'shown';
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    revealables.forEach((el) => {
      el.dataset.reveal = 'pending';
      io.observe(el);
    });
  }

  /* --- Count-up numerals anywhere --------------------------------------- */
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length) {
    const run = (el) => {
      const target = Number(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      if (!Number.isFinite(target)) return;
      if (reduceMotion) { el.textContent = target + suffix; return; }
      const dur = 1100;
      const start = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - start) / dur);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if (!('IntersectionObserver' in window)) {
      counters.forEach(run);
    } else {
      const cio = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          run(entry.target);
          cio.unobserve(entry.target);
        });
      }, { threshold: 0.5 });
      counters.forEach((el) => cio.observe(el));
    }
  }

  /* --- Footer year ------------------------------------------------------ */
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  /* --- Pantry ritual cards ---------------------------------------------- */
  const ritualDetail = document.querySelector('.ritual-detail');
  if (typeof ritualDetail?.showModal === 'function') {
    const back = ritualDetail.querySelector('.ritual-detail__back');
    const art = ritualDetail.querySelector('.ritual-detail__art');
    const title = ritualDetail.querySelector('#ritual-detail-title');
    const number = ritualDetail.querySelector('.ritual-detail__number');
    const blend = ritualDetail.querySelector('.ritual-detail__blend');
    const description = ritualDetail.querySelector('.ritual-detail__description');
    const detailsLink = ritualDetail.querySelector('.ritual-detail__link');
    const next = ritualDetail.querySelector('.ritual-detail__next');
    const nextName = next.querySelector('.ritual-detail__next-name');
    const status = ritualDetail.querySelector('[role="status"]');
    const cards = [...document.querySelectorAll('.ritual-card')];
    let triggerCard;
    let currentIndex = 0;
    let transition;

    const changeRitualView = (update, direction = '') => {
      if (document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
          && !location.search.includes('noanim')) {
        const root = document.documentElement;
        root.dataset.ritualMotion = direction;
        const animation = document.startViewTransition(update);
        transition = animation;
        const reset = () => {
          if (animation !== transition) return;
          delete root.dataset.ritualMotion;
          transition = null;
        };
        animation.finished.then(reset, reset);
      } else {
        update();
      }
    };

    const renderRitual = (index) => {
      currentIndex = index;
      const card = cards[index];
      const followingCard = cards[(index + 1) % cards.length];
      const counter = card.querySelector('.ritual-card__number').textContent;
      ritualDetail.dataset.ritualTone = card.dataset.ritualTone;
      art.replaceChildren(card.querySelector('.ritual-art').cloneNode(true));
      title.textContent = card.querySelector('.ritual-card__action').textContent;
      number.textContent = `The Ethiopian pantry / ${counter} of ${String(cards.length).padStart(2, '0')}`;
      blend.textContent = card.querySelector('.ritual-card__blend').textContent;
      description.textContent = card.dataset.ritualCopy;
      detailsLink.href = card.href;
      nextName.textContent = followingCard.querySelector('.ritual-card__action').textContent;
    };

    cards.forEach((card, index) => {
      card.addEventListener('click', (event) => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey
            || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (triggerCard) return;
        document.querySelector('.ritual-card--active')?.classList.remove('ritual-card--active');
        triggerCard = card;
        card.classList.add('ritual-card--active');
        status.textContent = '';
        renderRitual(index);
        changeRitualView(() => ritualDetail.showModal());
      });
    });

    next.addEventListener('click', () => {
      if (!triggerCard || !ritualDetail.open) return;
      const nextIndex = (currentIndex + 1) % cards.length;
      changeRitualView(() => {
        renderRitual(nextIndex);
        status.textContent = `${title.textContent}: ${blend.textContent}`;
      }, 'next');
    });

    const closeRitual = () => {
      if (!ritualDetail.open || !triggerCard) return;
      const card = triggerCard;
      changeRitualView(() => {
        ritualDetail.close();
        triggerCard = null;
        card.focus({ preventScroll: true });
      });
    };
    back.addEventListener('click', closeRitual);
    ritualDetail.addEventListener('cancel', (event) => {
      event.preventDefault();
      closeRitual();
    });
  }
  /* --- Cross-page view transitions -------------------------------------- */
  if (!reduceMotion && 'startViewTransition' in document && !location.search.includes('noanim')) {
    document.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target.closest('a[href]');
      if (!link) return;
      const href = link.getAttribute('href');
      if (!href || href.startsWith('#') || link.target === '_blank') return;
      if (link.hasAttribute('download')) return;
      let url;
      try { url = new URL(href, location.href); } catch { return; }
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      if (!document.startViewTransition) return;
      e.preventDefault();
      document.startViewTransition(() => { location.href = url.href; });
    });
  }
})();
