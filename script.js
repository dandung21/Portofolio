/* =====================================================================
   EMBER & OAK — behaviour
   Vanilla JS, no dependencies. Each module is self-contained and bails
   out quietly if its markup isn't on the page.
   ===================================================================== */
(function () {
  'use strict';

  var DESKTOP_BP = 900; // must match the CSS breakpoint
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Opening hours are declared once and reused by three modules. */
  var HOURS = {
    0: { open: 8,    close: 15 },
    1: { open: 6.5,  close: 18 },
    2: { open: 6.5,  close: 18 },
    3: { open: 6.5,  close: 18 },
    4: { open: 6.5,  close: 18 },
    5: { open: 6.5,  close: 19 },
    6: { open: 7.5,  close: 16 }
  };

  function formatHour(h) {
    var whole = Math.floor(h);
    var mins  = Math.round((h - whole) * 60);
    var suffix = whole >= 12 ? 'pm' : 'am';
    var display = whole % 12 === 0 ? 12 : whole % 12;
    return display + ':' + (mins < 10 ? '0' : '') + mins + ' ' + suffix;
  }

  function currentStatus() {
    var now = new Date();
    var today = HOURS[now.getDay()];
    var hour = now.getHours() + now.getMinutes() / 60;
    var isOpen = hour >= today.open && hour < today.close;

    return {
      isOpen: isOpen,
      day: now.getDay(),
      label: isOpen
        ? 'Open now · until ' + formatHour(today.close)
        : (hour < today.open
            ? 'Closed · opens ' + formatHour(today.open)
            : 'Closed · back at ' + formatHour(HOURS[(now.getDay() + 1) % 7].open))
    };
  }

  /* ------------------------------------------------------------------
     1. MOBILE NAVIGATION
     JS owns state only; CSS owns the animation. Closes on link tap,
     Escape, scrim tap, and on resize past the desktop breakpoint.
  ------------------------------------------------------------------ */
  (function mobileNav() {
    var toggle = document.getElementById('navToggle');
    var panel  = document.getElementById('primaryNav');
    var scrim  = document.getElementById('navScrim');
    if (!toggle || !panel) return;

    var isOpen = false;

    function setOpen(open) {
      isOpen = open;
      panel.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      document.body.style.overflow = open ? 'hidden' : '';

      if (!scrim) return;
      if (open) {
        scrim.hidden = false;
        requestAnimationFrame(function () { scrim.classList.add('is-visible'); });
      } else {
        scrim.classList.remove('is-visible');
        window.setTimeout(function () { if (!isOpen) scrim.hidden = true; }, 240);
      }
    }

    toggle.addEventListener('click', function () { setOpen(!isOpen); });

    // Tapping a link must close the panel — otherwise it covers the
    // section the user just asked to see.
    panel.addEventListener('click', function (e) {
      if (e.target.closest('a') && window.innerWidth < DESKTOP_BP) setOpen(false);
    });

    if (scrim) scrim.addEventListener('click', function () { setOpen(false); });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen) { setOpen(false); toggle.focus(); }
    });

    var resizeTimer;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        if (window.innerWidth >= DESKTOP_BP && isOpen) setOpen(false);
      }, 120);
    });
  })();

  /* ------------------------------------------------------------------
     2. NAV ELEVATION + READING PROGRESS + MOBILE ORDER BAR
     One rAF-throttled scroll listener drives all three, so we never
     stack multiple handlers on the same event.
  ------------------------------------------------------------------ */
  (function scrollChrome() {
    var nav      = document.getElementById('siteNav');
    var progress = document.getElementById('navProgress');
    var bar      = document.getElementById('orderBar');
    var footer   = document.querySelector('.footer');
    if (!nav) return;

    if (bar) {
      bar.hidden = false;
      var status = document.getElementById('orderBarStatus');
      if (status) status.textContent = currentStatus().label.replace('Open now · ', 'Open ');
    }

    var footerVisible = false;
    if (bar && footer && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        footerVisible = entries[0].isIntersecting;
      }, { threshold: 0 }).observe(footer);
    }

    var ticking = false;
    function update() {
      var y = window.scrollY;
      nav.classList.toggle('is-stuck', y > 8);

      if (progress) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.width = (max > 0 ? Math.min(y / max, 1) * 100 : 0) + '%';
      }

      // Show the order bar once the hero is behind us, but never over
      // the footer — it would cover the links it sits on top of.
      if (bar) bar.classList.toggle('is-visible', y > window.innerHeight * 0.7 && !footerVisible);

      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) { window.requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();
  })();

  /* ------------------------------------------------------------------
     3. SCROLL SPY
  ------------------------------------------------------------------ */
  (function scrollSpy() {
    var links = Array.prototype.slice.call(document.querySelectorAll('.nav__link[href^="#"]'));
    if (!links.length || !('IntersectionObserver' in window)) return;

    var sections = [];
    links.forEach(function (link) {
      var section = document.querySelector(link.getAttribute('href'));
      if (section) sections.push(section);
    });

    var visible = {};
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { visible[entry.target.id] = entry.isIntersecting; });

      var current = null;
      sections.forEach(function (s) { if (visible[s.id] && !current) current = s.id; });

      links.forEach(function (link) {
        var on = current !== null && link.getAttribute('href') === '#' + current;
        link.classList.toggle('is-current', on);
        if (on) link.setAttribute('aria-current', 'true');
        else    link.removeAttribute('aria-current');
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    sections.forEach(function (s) { observer.observe(s); });
  })();

  /* ------------------------------------------------------------------
     4. SCROLL REVEAL
  ------------------------------------------------------------------ */
  (function scrollReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window) || reduceMotion.matches) {
      Array.prototype.forEach.call(items, function (el) { el.classList.add('is-visible'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries, obs) {
      var batch = 0;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.style.transitionDelay = Math.min(batch * 40, 240) + 'ms';
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
        batch++;
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    Array.prototype.forEach.call(items, function (el) { observer.observe(el); });
  })();

  /* ------------------------------------------------------------------
     5. TICKER
     The marquee translates by -50%, which only loops seamlessly with
     two identical halves — so the second one is cloned here rather
     than duplicated in the markup.
  ------------------------------------------------------------------ */
  (function ticker() {
    var track = document.getElementById('tickerTrack');
    if (!track) return;
    var group = track.querySelector('.ticker__group');
    if (!group) return;
    track.appendChild(group.cloneNode(true));
  })();

  /* ------------------------------------------------------------------
     6. MENU FILTER
     Filters whole category groups. aria-pressed carries state; a polite
     live region announces the result so the change isn't silent.
  ------------------------------------------------------------------ */
  (function menuFilter() {
    var chips  = Array.prototype.slice.call(document.querySelectorAll('.chip[data-filter]'));
    var board  = document.getElementById('menuBoard');
    var status = document.getElementById('filterStatus');
    if (!chips.length || !board) return;

    var groups = Array.prototype.slice.call(board.querySelectorAll('.board__group'));

    function apply(filter) {
      var shownGroups = 0;
      var shownItems  = 0;

      groups.forEach(function (group) {
        var match = filter === 'all' || group.dataset.category === filter;
        group.classList.toggle('is-hidden', !match);
        if (!match) return;

        shownGroups++;
        shownItems += group.querySelectorAll('.item').length;

        if (!reduceMotion.matches) {
          group.classList.remove('is-visible');
          group.style.transitionDelay = Math.min((shownGroups - 1) * 60, 180) + 'ms';
          requestAnimationFrame(function () {
            requestAnimationFrame(function () { group.classList.add('is-visible'); });
          });
        }
      });

      chips.forEach(function (chip) {
        var active = chip.dataset.filter === filter;
        chip.classList.toggle('is-active', active);
        chip.setAttribute('aria-pressed', String(active));
      });

      if (status) {
        var name = chips.filter(function (c) { return c.dataset.filter === filter; })[0];
        status.textContent = 'Showing ' + shownItems + ' item' + (shownItems === 1 ? '' : 's') +
                             ' across ' + shownGroups + ' section' + (shownGroups === 1 ? '' : 's') +
                             ' — ' + (name ? name.textContent.toLowerCase() : filter) + '.';
      }
    }

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () { apply(chip.dataset.filter); });
    });
  })();

  /* ------------------------------------------------------------------
     7. OPENING HOURS
     Drives the hero badge and marks today's row in the hours table, so
     none of it is hard-coded into the markup and going stale.
  ------------------------------------------------------------------ */
  (function openingHours() {
    var state = currentStatus();

    var badge = document.getElementById('openBadge');
    var text  = document.getElementById('openBadgeText');
    if (text)  text.textContent = state.label;
    if (badge) badge.classList.toggle('is-closed', !state.isOpen);

    document.querySelectorAll('.hours tr[data-day]').forEach(function (row) {
      var days = row.dataset.day.split(',').map(Number);
      if (days.indexOf(state.day) !== -1) row.classList.add('is-today');
    });
  })();

  /* ------------------------------------------------------------------
     8. CONTACT FORM
     Validates on blur (never on keystroke), re-checks live once a field
     is already in error, focuses the first invalid field on submit, and
     announces the outcome politely.

     NOTE: no backend — submission is simulated. Point `sendMessage` at a
     real endpoint to make it live.
  ------------------------------------------------------------------ */
  (function contactForm() {
    var form   = document.getElementById('contactForm');
    var button = document.getElementById('submitBtn');
    var status = document.getElementById('formStatus');
    if (!form || !button) return;

    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    var RULES = {
      name: function (v) {
        if (!v.trim()) return 'Please tell us your name so we know who to reply to.';
        if (v.trim().length < 2) return 'That looks a little short — please enter your full name.';
        return '';
      },
      email: function (v) {
        if (!v.trim()) return 'We need an email address to get back to you.';
        if (!EMAIL_RE.test(v.trim())) return 'That address is missing something — check for a typo, e.g. name@example.com';
        return '';
      },
      message: function (v) {
        if (!v.trim()) return 'Let us know what you need — even one line is fine.';
        if (v.trim().length < 10) return 'A little more detail helps us answer properly (10 characters minimum).';
        return '';
      }
    };

    function fieldOf(input) { return input.closest('.field'); }

    function showError(input, message) {
      var error = document.getElementById(input.id + '-error');
      if (!error) return;
      fieldOf(input).classList.add('has-error');
      error.textContent = message;
      input.setAttribute('aria-invalid', 'true');
    }

    function clearError(input) {
      var error = document.getElementById(input.id + '-error');
      if (!error) return;
      fieldOf(input).classList.remove('has-error');
      error.textContent = '';
      input.removeAttribute('aria-invalid');
    }

    function validate(input, silent) {
      var rule = RULES[input.name];
      if (!rule) return true;
      var message = rule(input.value);
      if (message) {
        if (!silent) showError(input, message);
        return false;
      }
      clearError(input);
      return true;
    }

    var inputs = Object.keys(RULES).map(function (n) {
      return form.querySelector('[name="' + n + '"]');
    }).filter(Boolean);

    inputs.forEach(function (input) {
      input.addEventListener('blur', function () { validate(input); });
      // Once a field is already wrong, re-check live so the error clears
      // the moment it becomes valid (silent: no new error while typing).
      input.addEventListener('input', function () {
        if (fieldOf(input).classList.contains('has-error')) validate(input, true);
      });
    });

    function setStatus(message, type) {
      if (!status) return;
      status.textContent = message;
      status.className = 'form__status' + (type ? ' is-' + type : '');
    }

    function sendMessage(data) {
      // Replace with a real fetch() to your endpoint.
      return new Promise(function (resolve) {
        window.setTimeout(function () { resolve(data); }, 1100);
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      setStatus('', '');

      var firstInvalid = null;
      var invalidCount = 0;
      inputs.forEach(function (input) {
        if (validate(input)) return;
        invalidCount++;
        if (!firstInvalid) firstInvalid = input;
      });

      if (firstInvalid) {
        firstInvalid.focus();
        setStatus('Please fix the highlighted field' + (invalidCount > 1 ? 's' : '') + ' above.', 'error');
        return;
      }

      button.classList.add('is-loading');
      button.disabled = true;
      button.querySelector('.btn__label').textContent = 'Sending…';
      setStatus('Sending your message…', '');

      sendMessage(new FormData(form))
        .then(function () {
          form.reset();
          setStatus('Thanks — that\'s with us. We reply within one working day.', 'success');
        })
        .catch(function () {
          setStatus('Something went wrong sending that. Try again, or call us on +1 555 014 2200.', 'error');
        })
        .finally(function () {
          button.classList.remove('is-loading');
          button.disabled = false;
          button.querySelector('.btn__label').textContent = 'Send message';
        });
    });
  })();

})();
