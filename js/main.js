/**
 * Main UI controller for The Ramaya Films.
 * Renders dynamic portfolio grids and wires navigation, filters, modals, and form feedback.
 */
(() => {
  const data = window.RAMAYA_DATA || {};

  const navbar = document.getElementById('navbar');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  const storiesGrid = document.getElementById('storiesGrid');
  const storyFilters = document.getElementById('storyFilters');
  const featuredFilmContainer = document.getElementById('featuredFilmContainer');
  const filmsGrid = document.getElementById('filmsGrid');
  const faqList = document.getElementById('faqList');

  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const closeLightboxBtn = document.getElementById('closeLightboxBtn');

  const videoModal = document.getElementById('videoModal');
  const cinemaPlayer = document.getElementById('cinemaPlayer');
  const videoCaption = document.getElementById('videoCaption');
  const closeVideoBtn = document.getElementById('closeVideoBtn');

  const inquiryForm = document.getElementById('inquiryForm');
  const formSuccess = document.getElementById('formSuccess');

  /** Create a reusable play icon SVG element. */
  function createPlayIcon(sizeClass) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', `${sizeClass} fill-current`);
    svg.setAttribute('viewBox', '0 0 24 24');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M8 5v14l11-7z');
    svg.appendChild(path);
    return svg;
  }

  /** Render the Wedding Stories grid from RAMAYA_DATA.stories. */
  function renderStories(stories) {
    if (!storiesGrid || !Array.isArray(stories)) return;
    storiesGrid.innerHTML = '';

    stories.forEach((story) => {
      const card = document.createElement('article');
      card.className = 'story-card card-hover group cursor-pointer';
      card.dataset.category = story.category;

      const frame = document.createElement('div');
      frame.className = 'relative aspect-[4/5] overflow-hidden bg-charcoal border gold-border';

      const img = document.createElement('img');
      img.src = story.image;
      img.alt = story.alt || 'The Ramaya Films Wedding Story';
      img.loading = 'lazy';
      img.className = 'w-full h-full object-cover';

      frame.append(img);
      card.appendChild(frame);

      card.addEventListener('click', () => openLightbox(story.image, img.alt));
      storiesGrid.appendChild(card);
    });
  }

  /** Render the Featured Film banner and 3-column Film grid. */
  function renderFilms(featured, films) {
    if (featuredFilmContainer) featuredFilmContainer.innerHTML = '';
    if (filmsGrid) filmsGrid.innerHTML = '';

    if (featuredFilmContainer && featured) {
      const wrapper = document.createElement('div');
      wrapper.className = 'relative aspect-video w-full overflow-hidden border gold-border group cursor-pointer mb-12';

      const img = document.createElement('img');
      img.src = featured.poster;
      img.alt = featured.title;
      img.className = 'w-full h-full object-cover group-hover:scale-105 transition-transform duration-700';

      const overlay = document.createElement('div');
      overlay.className = 'absolute inset-0 bg-black/45 group-hover:bg-black/35 transition-colors flex flex-col items-center justify-center text-center p-6';

      const playBtn = document.createElement('div');
      playBtn.className = 'w-20 h-20 rounded-full border border-gold bg-obsidian/70 backdrop-blur-sm flex items-center justify-center text-gold group-hover:scale-110 group-hover:bg-gold group-hover:text-obsidian transition-all duration-300';
      playBtn.appendChild(createPlayIcon('w-8 h-8 ml-1'));

      const badge = document.createElement('span');
      badge.className = 'mt-5 text-[11px] uppercase tracking-[0.35em] text-goldLight';
      badge.textContent = featured.badge;

      const title = document.createElement('h3');
      title.className = 'font-serif text-3xl md:text-5xl text-ivory mt-2';
      title.textContent = featured.title;

      overlay.append(playBtn, badge, title);
      wrapper.append(img, overlay);
      wrapper.addEventListener('click', () => openVideoModal(featured.modalTitle, featured.videoUrl));
      featuredFilmContainer.appendChild(wrapper);
    }

    if (filmsGrid && Array.isArray(films)) {
      filmsGrid.innerHTML = '';
      films.forEach((film) => {
        const item = document.createElement('div');
        item.className = 'group cursor-pointer';

        const frame = document.createElement('div');
        frame.className = 'relative aspect-video overflow-hidden border border-white/10';

        const img = document.createElement('img');
        img.src = film.poster;
        img.alt = film.title;
        img.loading = 'lazy';
        img.className = 'w-full h-full object-cover group-hover:scale-105 transition-transform duration-500';

        const overlay = document.createElement('div');
        overlay.className = 'absolute inset-0 bg-black/40 flex items-center justify-center';

        const playCircle = document.createElement('span');
        playCircle.className = 'w-12 h-12 rounded-full border border-gold/80 bg-black/60 flex items-center justify-center text-gold group-hover:bg-gold group-hover:text-obsidian transition-all';
        playCircle.appendChild(createPlayIcon('w-5 h-5 ml-0.5'));

        overlay.appendChild(playCircle);
        frame.append(img, overlay);

        const title = document.createElement('h4');
        title.className = 'font-serif text-2xl text-ivory mt-4 group-hover:text-gold transition-colors';
        title.textContent = film.title;

        const subtitle = document.createElement('p');
        subtitle.className = 'text-xs uppercase tracking-[0.2em] text-ivory/60 mt-1';
        subtitle.textContent = film.subtitle;

        item.append(frame, title, subtitle);
        item.addEventListener('click', () => openVideoModal(film.modalTitle, film.videoUrl));
        filmsGrid.appendChild(item);
      });
    }
  }

  /** Render FAQ accordion items from RAMAYA_DATA.faqs. */
  function renderFaqs(faqs) {
    if (!faqList || !Array.isArray(faqs)) return;
    faqList.innerHTML = '';

    faqs.forEach((faq, index) => {
      const item = document.createElement('div');
      item.className = 'border gold-border bg-charcoal/70 transition-colors';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'w-full px-6 py-5 text-left flex items-center justify-between gap-4 focus:outline-none group';
      btn.setAttribute('aria-expanded', index === 0 ? 'true' : 'false');

      const question = document.createElement('span');
      question.className = 'font-serif text-xl md:text-2xl text-ivory group-hover:text-goldLight transition-colors';
      question.textContent = faq.question;

      const icon = document.createElement('span');
      icon.className = 'text-gold text-2xl font-light leading-none shrink-0 transition-transform duration-300';
      icon.textContent = index === 0 ? '−' : '+';

      const answerWrap = document.createElement('div');
      answerWrap.className = index === 0
        ? 'px-6 pb-6 text-sm text-ivory/75 font-light leading-relaxed border-t border-white/5 pt-4'
        : 'hidden px-6 pb-6 text-sm text-ivory/75 font-light leading-relaxed border-t border-white/5 pt-4';
      answerWrap.textContent = faq.answer;

      btn.addEventListener('click', () => {
        const isOpen = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!isOpen));
        icon.textContent = isOpen ? '+' : '−';
        answerWrap.classList.toggle('hidden', isOpen);
      });

      btn.append(question, icon);
      item.append(btn, answerWrap);
      faqList.appendChild(item);
    });
  }

  /** Filter displayed story cards by category. */
  function setupFilters() {
    if (!storyFilters) return;
    const buttons = storyFilters.querySelectorAll('.filter-btn');

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => {
          b.classList.remove('active');
          b.classList.add('border-white/15', 'text-ivory/75');
        });
        btn.classList.add('active');
        btn.classList.remove('border-white/15', 'text-ivory/75');

        const filter = btn.dataset.filter;
        const cards = storiesGrid ? storiesGrid.querySelectorAll('.story-card') : [];
        cards.forEach((card) => {
          const matches = filter === 'all' || card.dataset.category === filter;
          card.style.display = matches ? 'block' : 'none';
        });
      });
    });
  }

  function openLightbox(src, altText) {
    if (!lightboxModal || !lightboxImg || !lightboxCaption) return;
    lightboxImg.src = src;
    lightboxImg.alt = altText || '';
    lightboxCaption.textContent = '';
    lightboxCaption.classList.add('hidden');
    lightboxModal.classList.remove('hidden');
  }

  function closeLightbox() {
    if (!lightboxModal || !lightboxImg) return;
    lightboxModal.classList.add('hidden');
    lightboxImg.src = '';
  }

  function openVideoModal(title, src) {
    if (!videoModal || !cinemaPlayer || !videoCaption) return;
    cinemaPlayer.src = src;
    videoCaption.textContent = title;
    videoModal.classList.remove('hidden');
    cinemaPlayer.play().catch(() => {});
  }

  function closeVideoModal() {
    if (!videoModal || !cinemaPlayer) return;
    cinemaPlayer.pause();
    cinemaPlayer.removeAttribute('src');
    cinemaPlayer.load();
    videoModal.classList.add('hidden');
  }

  /** Toggle navbar background solidity and active section keyword on scroll. */
  function handleNavbarScroll() {
    const isHomePage = Boolean(document.getElementById('stories'));

    if (navbar) {
      navbar.classList.toggle('navbar-scrolled', !isHomePage || window.scrollY > 40);
    }

    if (!isHomePage) return;

    const sections = ['home', 'stories', 'films', 'faq', 'about'];
    const scrollPos = window.scrollY + 180;
    let currentId = 'home';

    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el && el.offsetTop <= scrollPos) {
        currentId = id;
      }
    });

    document.querySelectorAll('header .nav-keyword').forEach((link) => {
      const href = link.getAttribute('href');
      const isMatch = href === `#${currentId}` || (currentId === 'about' && href === 'about.html');
      link.classList.toggle('active', isMatch);
    });
  }

  function init() {
    renderStories(data.stories);
    renderFilms(data.featuredFilm, data.films);
    renderFaqs(data.faqs);
    setupFilters();
    handleNavbarScroll();

    window.addEventListener('scroll', handleNavbarScroll, { passive: true });

    if (mobileMenuBtn && mobileMenu) {
      mobileMenuBtn.addEventListener('click', () => {
        const isHidden = mobileMenu.classList.toggle('hidden');
        mobileMenuBtn.setAttribute('aria-expanded', String(!isHidden));
      });

      mobileMenu.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          mobileMenu.classList.add('hidden');
          mobileMenuBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }

    if (closeLightboxBtn) closeLightboxBtn.addEventListener('click', closeLightbox);
    if (closeVideoBtn) closeVideoBtn.addEventListener('click', closeVideoModal);

    if (lightboxModal) {
      lightboxModal.addEventListener('click', (e) => {
        if (e.target === lightboxModal) closeLightbox();
      });
    }

    if (videoModal) {
      videoModal.addEventListener('click', (e) => {
        if (e.target === videoModal) closeVideoModal();
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (lightboxModal && !lightboxModal.classList.contains('hidden')) closeLightbox();
      if (videoModal && !videoModal.classList.contains('hidden')) closeVideoModal();
    });

    setupPhoneValidation();
    setupRelaxedDatePicker();
    setupLocationAutocomplete();

    if (inquiryForm && formSuccess) {
      const submitBtn = inquiryForm.querySelector('button[type="submit"]');
      const defaultSuccessText = formSuccess.textContent.trim();

      inquiryForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const sheetCfg = data.googleSheetConfig || {};
        const webAppUrl = (sheetCfg.webAppUrl || '').trim();
        const formData = new FormData(inquiryForm);
        const payload = new URLSearchParams({
          fullName: String(formData.get('fullName') || '').trim(),
          phone: String(formData.get('phone') || '').trim(),
          eventDate: String(formData.get('eventDate') || '').trim(),
          location: String(formData.get('location') || '').trim(),
          details: String(formData.get('details') || '').trim()
        });

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Sending...';
        }
        formSuccess.classList.add('hidden');
        formSuccess.textContent = defaultSuccessText;

        try {
          if (webAppUrl) {
            await fetch(webAppUrl, {
              method: 'POST',
              mode: 'no-cors',
              body: payload
            });
          }

          formSuccess.classList.remove('hidden');
          inquiryForm.reset();
          const suggestionsEl = document.getElementById('locationSuggestions');
          if (suggestionsEl) suggestionsEl.classList.add('hidden');
          const datePickerEl = document.getElementById('eventDatePicker');
          if (datePickerEl) datePickerEl.classList.add('hidden');
        } catch {
          formSuccess.textContent = 'Could not send inquiry right now. Please try again.';
          formSuccess.classList.remove('hidden');
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Send Inquiry';
          }
        }
      });
    }
  }

  /** Enforce digits-only 10-digit phone number input and validation. */
  function setupPhoneValidation() {
    const phoneInput = document.getElementById('phone');
    if (!phoneInput) return;

    phoneInput.addEventListener('input', () => {
      const digitsOnly = phoneInput.value.replace(/\D/g, '').slice(0, 10);
      if (phoneInput.value !== digitsOnly) {
        phoneInput.value = digitsOnly;
      }
      phoneInput.setCustomValidity('');
    });

    phoneInput.addEventListener('invalid', () => {
      if (phoneInput.validity.patternMismatch || phoneInput.value.length !== 10) {
        phoneInput.setCustomValidity('Please enter a valid 10-digit phone number.');
      }
    });
  }

  /** Relaxed Day / Month / Year calendar picker with quick month & year selectors and manual input support. */
  function setupRelaxedDatePicker() {
    const input = document.getElementById('eventDate');
    const toggleBtn = document.getElementById('eventDateBtn');
    const picker = document.getElementById('eventDatePicker');
    if (!input || !picker) return;

    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
    const today = new Date();
    const baseYear = today.getFullYear();
    let viewMonth = today.getMonth();
    let viewYear = baseYear;
    let selectedDate = null;

    function pad2(n) {
      return String(n).padStart(2, '0');
    }

    function formatDMY(date) {
      return `${pad2(date.getDate())} / ${pad2(date.getMonth() + 1)} / ${date.getFullYear()}`;
    }

    function isSameDay(a, b) {
      return a && b &&
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate();
    }

    function closePicker() {
      picker.classList.add('hidden');
      if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');
    }

    function openPicker() {
      renderCalendar();
      picker.classList.remove('hidden');
      if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'true');
    }

    function renderCalendar() {
      picker.innerHTML = '';

      // Header: Prev, Month Select, Year Select, Next
      const header = document.createElement('div');
      header.className = 'flex items-center justify-between gap-2 mb-3';

      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.setAttribute('aria-label', 'Previous month');
      prevBtn.className = 'px-2 py-1 text-gold hover:bg-charcoal border border-white/10 text-xs';
      prevBtn.textContent = '‹';
      prevBtn.addEventListener('click', () => {
        if (viewMonth === 0) {
          viewMonth = 11;
          viewYear -= 1;
        } else {
          viewMonth -= 1;
        }
        renderCalendar();
      });

      const selectsWrap = document.createElement('div');
      selectsWrap.className = 'flex items-center gap-1.5 flex-1 justify-center';

      const monthSelect = document.createElement('select');
      monthSelect.setAttribute('aria-label', 'Select month');
      monthSelect.className = 'bg-charcoal border border-white/15 text-xs text-ivory px-2 py-1 focus:border-gold focus:outline-none cursor-pointer';
      months.forEach((m, idx) => {
        const opt = document.createElement('option');
        opt.value = String(idx);
        opt.textContent = m;
        if (idx === viewMonth) opt.selected = true;
        monthSelect.appendChild(opt);
      });
      monthSelect.addEventListener('change', () => {
        viewMonth = Number(monthSelect.value);
        renderCalendar();
      });

      const yearSelect = document.createElement('select');
      yearSelect.setAttribute('aria-label', 'Select year');
      yearSelect.className = 'bg-charcoal border border-white/15 text-xs text-ivory px-2 py-1 focus:border-gold focus:outline-none cursor-pointer';
      for (let y = baseYear; y <= baseYear + 4; y += 1) {
        const opt = document.createElement('option');
        opt.value = String(y);
        opt.textContent = String(y);
        if (y === viewYear) opt.selected = true;
        yearSelect.appendChild(opt);
      }
      yearSelect.addEventListener('change', () => {
        viewYear = Number(yearSelect.value);
        renderCalendar();
      });

      selectsWrap.append(monthSelect, yearSelect);

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.setAttribute('aria-label', 'Next month');
      nextBtn.className = 'px-2 py-1 text-gold hover:bg-charcoal border border-white/10 text-xs';
      nextBtn.textContent = '›';
      nextBtn.addEventListener('click', () => {
        if (viewMonth === 11) {
          viewMonth = 0;
          viewYear += 1;
        } else {
          viewMonth += 1;
        }
        renderCalendar();
      });

      header.append(prevBtn, selectsWrap, nextBtn);

      // Weekday labels
      const weekRow = document.createElement('div');
      weekRow.className = 'grid grid-cols-7 gap-1 text-center text-[10px] uppercase tracking-wider text-gold/80 mb-1.5';
      weekdays.forEach((wd) => {
        const cell = document.createElement('span');
        cell.textContent = wd;
        weekRow.appendChild(cell);
      });

      // Days grid
      const daysGrid = document.createElement('div');
      daysGrid.className = 'grid grid-cols-7 gap-1 text-center text-xs';

      const firstDay = new Date(viewYear, viewMonth, 1).getDay();
      const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();

      for (let blank = 0; blank < firstDay; blank += 1) {
        daysGrid.appendChild(document.createElement('span'));
      }

      for (let day = 1; day <= totalDays; day += 1) {
        const current = new Date(viewYear, viewMonth, day);
        const dayBtn = document.createElement('button');
        dayBtn.type = 'button';
        dayBtn.textContent = String(day);

        const selected = isSameDay(current, selectedDate);
        const isToday = isSameDay(current, today);

        dayBtn.className = selected
          ? 'py-1.5 bg-gold text-obsidian font-semibold transition-colors'
          : isToday
            ? 'py-1.5 border border-gold/60 text-goldLight hover:bg-gold hover:text-obsidian transition-colors'
            : 'py-1.5 text-ivory/90 hover:bg-gold hover:text-obsidian transition-colors';

        dayBtn.addEventListener('click', () => {
          selectedDate = current;
          input.value = formatDMY(current);
          closePicker();
        });

        daysGrid.appendChild(dayBtn);
      }

      // Footer hint
      const footer = document.createElement('div');
      footer.className = 'flex items-center justify-between pt-3 mt-3 border-t border-white/10 text-[10px] uppercase tracking-wider text-ivory/50';
      const hint = document.createElement('span');
      hint.textContent = 'Format: DD / MM / YYYY';
      const closeTextBtn = document.createElement('button');
      closeTextBtn.type = 'button';
      closeTextBtn.className = 'text-gold hover:text-goldLight';
      closeTextBtn.textContent = 'Close';
      closeTextBtn.addEventListener('click', closePicker);
      footer.append(hint, closeTextBtn);

      picker.append(header, weekRow, daysGrid, footer);
    }

    input.addEventListener('focus', openPicker);
    input.addEventListener('click', openPicker);

    if (toggleBtn) {
      toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (picker.classList.contains('hidden')) {
          openPicker();
        } else {
          closePicker();
        }
      });
    }

    document.addEventListener('click', (e) => {
      if (picker.classList.contains('hidden')) return;
      if (!picker.contains(e.target) && e.target !== input && (!toggleBtn || !toggleBtn.contains(e.target))) {
        closePicker();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !picker.classList.contains('hidden')) {
        closePicker();
      }
    });
  }

  /** Format a Photon GeoJSON feature into a clean readable location label. */
  function formatPhotonLabel(props) {
    if (!props) return '';
    const parts = [props.name, props.city || props.county, props.state, props.country]
      .filter((val, idx, arr) => val && arr.indexOf(val) === idx);
    return parts.join(', ');
  }

  /** Enable real-time location autocomplete using instant local matches + live Photon geocoding. */
  function setupLocationAutocomplete() {
    const input = document.getElementById('location');
    const list = document.getElementById('locationSuggestions');
    if (!input || !list) return;

    const localPlaces = Array.isArray(data.popularLocations) ? data.popularLocations : [];
    let debounceTimer = null;
    let activeController = null;
    let activeIndex = -1;

    function hideList() {
      list.classList.add('hidden');
      list.innerHTML = '';
      activeIndex = -1;
      input.setAttribute('aria-expanded', 'false');
    }

    function selectLocation(value) {
      input.value = value;
      hideList();
    }

    function updateHighlight(items) {
      items.forEach((li, idx) => {
        const isActive = idx === activeIndex;
        li.classList.toggle('bg-charcoal', isActive);
        li.classList.toggle('text-goldLight', isActive);
        li.setAttribute('aria-selected', String(isActive));
      });
    }

    function renderOptions(options) {
      list.innerHTML = '';
      activeIndex = -1;
      if (!options.length) {
        hideList();
        return;
      }

      options.forEach((label) => {
        const li = document.createElement('li');
        li.role = 'option';
        li.setAttribute('aria-selected', 'false');
        li.className = 'px-4 py-2.5 text-sm text-ivory/90 hover:bg-charcoal hover:text-goldLight cursor-pointer transition-colors flex items-center justify-between gap-3';
        li.textContent = label;
        li.addEventListener('mousedown', (e) => {
          e.preventDefault();
          selectLocation(label);
        });
        list.appendChild(li);
      });

      list.classList.remove('hidden');
      input.setAttribute('aria-expanded', 'true');
    }

    function getLocalMatches(query) {
      const q = query.toLowerCase();
      return localPlaces.filter((place) => place.toLowerCase().includes(q)).slice(0, 6);
    }

    async function fetchLiveMatches(query) {
      if (activeController) activeController.abort();
      activeController = new AbortController();

      try {
        const url = `https://photon.komoot.io/api/?limit=6&q=${encodeURIComponent(query)}`;
        const res = await fetch(url, { signal: activeController.signal });
        if (!res.ok) return;
        const json = await res.json();
        if (input.value.trim() !== query) return;

        const liveLabels = (json.features || [])
          .map((f) => formatPhotonLabel(f.properties))
          .filter(Boolean);

        const merged = [...getLocalMatches(query), ...liveLabels]
          .filter((val, idx, arr) => arr.indexOf(val) === idx)
          .slice(0, 6);

        renderOptions(merged);
      } catch {
        // Ignore aborted requests or network issues; local matches remain visible
      }
    }

    input.addEventListener('input', () => {
      const query = input.value.trim();
      clearTimeout(debounceTimer);

      if (!query) {
        if (activeController) activeController.abort();
        hideList();
        return;
      }

      const instant = getLocalMatches(query);
      if (instant.length) {
        renderOptions(instant);
      }

      if (query.length >= 2) {
        debounceTimer = setTimeout(() => fetchLiveMatches(query), 220);
      }
    });

    input.addEventListener('keydown', (e) => {
      if (list.classList.contains('hidden')) return;
      const items = Array.from(list.querySelectorAll('li'));
      if (!items.length) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        activeIndex = (activeIndex + 1) % items.length;
        updateHighlight(items);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        activeIndex = (activeIndex - 1 + items.length) % items.length;
        updateHighlight(items);
      } else if (e.key === 'Enter' && activeIndex >= 0) {
        e.preventDefault();
        selectLocation(items[activeIndex].textContent);
      } else if (e.key === 'Escape') {
        hideList();
      }
    });

    input.addEventListener('blur', () => {
      setTimeout(hideList, 120);
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
