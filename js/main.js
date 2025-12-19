/* eslint-env browser */
(() => {
  const qs = (sel, root = document) => root.querySelector(sel);
  const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // Footer year
  const yearEl = qs('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Desktop dropdown (hover + click accessibility)
  const dropdownBtn = qs('.menu__dropdownBtn');
  const dropdown = qs('#dropdown-1');
  if (dropdownBtn && dropdown) {
    let closeTimer = null;
    const open = () => {
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
      dropdown.classList.add('is-open');
      dropdownBtn.setAttribute('aria-expanded', 'true');
    };
    const close = () => {
      dropdown.classList.remove('is-open');
      dropdownBtn.setAttribute('aria-expanded', 'false');
    };

    const scheduleClose = () => {
      if (closeTimer) clearTimeout(closeTimer);
      // Небольшая задержка убирает «мигание» и даёт спокойно увести курсор
      // с кнопки на выпадающее меню, не закрывая его.
      closeTimer = window.setTimeout(close, 250);
    };

    dropdownBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (dropdown.classList.contains('is-open')) close();
      else open();
    });

    // open on hover for desktop-like behavior
    const li = dropdownBtn.closest('.menu__item--dropdown');
    if (li) {
      li.addEventListener('mouseenter', open);
      li.addEventListener('mouseleave', (e) => {
        // Если курсор уходит с кнопки прямо на меню (оно может быть
        // визуально «вынесено» абсолютным позиционированием), не закрываем.
        const to = e.relatedTarget;
        if (to && (li.contains(to) || dropdown.contains(to))) return;
        scheduleClose();
      });

      dropdown.addEventListener('mouseenter', open);
      dropdown.addEventListener('mouseleave', (e) => {
        const to = e.relatedTarget;
        if (to && (li.contains(to) || dropdown.contains(to))) return;
        scheduleClose();
      });
    }

    document.addEventListener('click', (e) => {
      const target = e.target;
      const clickedInside = dropdown.contains(target) || dropdownBtn.contains(target);
      if (!clickedInside) close();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
    });
  }

  // Mobile menu
  const burger = qs('#burger');
  const mobileMenu = qs('#mobileMenu');
  const mobileClose = qs('#mobileClose');
  const mobileBackdrop = qs('#mobileBackdrop');

  const lockBody = (lock) => {
    document.documentElement.classList.toggle('no-scroll', lock);
    document.body.style.overflow = lock ? 'hidden' : '';
  };

  const openMobile = () => {
    if (!mobileMenu) return;
    mobileMenu.classList.add('is-open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    if (burger) burger.setAttribute('aria-expanded', 'true');
    lockBody(true);
  };

  const closeMobile = () => {
    if (!mobileMenu) return;
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    if (burger) burger.setAttribute('aria-expanded', 'false');
    lockBody(false);
  };

  if (burger) burger.addEventListener('click', openMobile);
  if (mobileClose) mobileClose.addEventListener('click', closeMobile);
  if (mobileBackdrop) mobileBackdrop.addEventListener('click', closeMobile);
  qsa('.mobileMenu a').forEach((a) => a.addEventListener('click', closeMobile));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMobile();
  });

  // Slider (Swiper)
  if (window.Swiper) {
    // eslint-disable-next-line no-new
    new window.Swiper('#casesSwiper', {
      slidesPerView: 1,
      spaceBetween: 14,
      loop: true,
      navigation: {
        nextEl: '#casesNext',
        prevEl: '#casesPrev',
      },
      breakpoints: {
        768: { slidesPerView: 2 },
        1024: { slidesPerView: 3 },
      },
    });
  }

  // Form sending (bottom + modal) — fetch without reload
  // ВАЖНО: замени на свой Formcarry endpoint вида:
  // https://formcarry.com/s/XXXXXXXX
  // (взять в Formcarry Dashboard → твоя форма → Setup)
  // Formcarry endpoint (уже задан пользователем)
  const FORM_ENDPOINT = 'https://formcarry.com/s/TnSGUcD3f-Y';

  const LS_KEY = 'dc_contact_draft_v1';

  const validate = (form) => {
    let ok = true;
    const fields = qsa('input[name], textarea[name]', form);
    const errors = new Map();

    fields.forEach((el) => {
      const name = el.name;
      let msg = '';
      if (el.required && !el.value.trim()) msg = 'Поле обязательно';
      if (!msg && el.minLength > 0 && el.value.trim().length < el.minLength) msg = `Минимум ${el.minLength} символов`;
      if (!msg && el.type === 'email') {
        // naive email check
        const v = el.value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = 'Некорректный email';
      }
      if (msg) ok = false;
      errors.set(name, msg);
    });

    // render errors
    errors.forEach((msg, name) => {
      const out = qs(`[data-error-for="${name}"]`, form);
      if (out) out.textContent = msg || '';
    });

    return ok;
  };

  const saveDraft = (data) => {
    try { localStorage.setItem(LS_KEY, JSON.stringify(data)); } catch (_) {}
  };

  const loadDraft = () => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (_) { return null; }
  };

  const fillFromDraft = (form) => {
    const d = loadDraft();
    if (!d) return;
    qsa('input[name], textarea[name]', form).forEach((el) => {
      if (typeof d[el.name] === 'string') el.value = d[el.name];
    });
  };

  const bindDraftSave = (form) => {
    const handler = () => {
      const data = {};
      qsa('input[name], textarea[name]', form).forEach((el) => { data[el.name] = el.value; });
      saveDraft(data);
    };
    qsa('input[name], textarea[name]', form).forEach((el) => el.addEventListener('input', handler));
  };

  const setLoading = (form, isLoading) => {
    const btn = qs('button[type="submit"]', form);
    if (!btn) return;
    btn.disabled = !!isLoading;
    btn.classList.toggle('is-loading', !!isLoading);
  };

  const setStatus = (form, text) => {
    const statusEl = qs('#formStatus', form) || qs('[data-form-status]', form);
    if (statusEl) statusEl.textContent = text || '';
  };

  const submitForm = async (form) => {
    setStatus(form, '');
    if (!validate(form)) return;

    setLoading(form, true);

    const fd = new FormData(form);
    const payload = Object.fromEntries(fd.entries());
    // keep draft in LS
    saveDraft(payload);

    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      form.reset();
      setStatus(form, 'Спасибо! Мы получили вашу заявку.');
    } catch (err) {
      setStatus(form, 'Ошибка отправки. Пожалуйста, попробуйте еще раз.');
      // eslint-disable-next-line no-console
      console.error(err);
    } finally {
      setLoading(form, false);
    }
  };

  const attachForm = (form) => {
    if (!form) return;
    fillFromDraft(form);
    bindDraftSave(form);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      submitForm(form);
    });
  };

  attachForm(qs('#contactForm'));
  attachForm(qs('#modalForm'));

  // Modal open/close (vanilla; advanced task can replace with React + rAF)
  const modal = qs('#contactModal');

  const openModal = () => {
    if (!modal) return;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    lockBody(true);

    // History API: add #contact to URL
    if (location.hash !== '#contact') history.pushState({ modal: 'contact' }, '', '#contact');
  };

  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    lockBody(false);

    // if we are on #contact, go back
    if (location.hash === '#contact') history.back();
  };

  // open buttons
  const openBtns = [qs('#openContact'), qs('#openContactMobile'), ...qsa('[data-open-contact]')].filter(Boolean);
  openBtns.forEach((b) => b.addEventListener('click', openModal));

  // close buttons/backdrop
  qsa('[data-close-modal]').forEach((el) => el.addEventListener('click', closeModal));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('is-open')) closeModal();
  });

  // Back button handling
  window.addEventListener('popstate', () => {
    // When user presses back from #contact, popstate triggers; close modal if open.
    if (!modal) return;
    if (location.hash === '#contact') {
      // opened from outside (e.g., user directly typed #contact)
      openModal();
    } else {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      lockBody(false);
    }
  });

  // If page loaded with #contact
  if (location.hash === '#contact') openModal();
})();
