/* ============================================================
   SIGNATURE A/C FAMILY RESTO BAR — SCRIPT.JS
   Vanilla JavaScript only. No external libraries.
   Sections:
     1. Preloader
     2. Sticky navbar + mobile menu
     3. Smooth-scroll close on link click
     4. Scroll-reveal animations (IntersectionObserver)
     5. Back-to-top button
     6. FAQ accordion
     7. Opening-hours live status
     8. Reservation form validation
     9. Footer year
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {

  /* ---------- 1. PRELOADER ---------- */
  var preloader = document.getElementById('preloader');
  window.addEventListener('load', function () {
    // Small delay so the animation is perceivable even on fast connections.
    setTimeout(function () {
      if (preloader) preloader.classList.add('loaded');
    }, 350);
  });

  /* ---------- 2. STICKY NAVBAR + MOBILE MENU ---------- */
  var navbar = document.getElementById('navbar');
  var navToggle = document.getElementById('navToggle');
  var navMenu = document.getElementById('navMenu');

  function updateNavbarState() {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }
  updateNavbarState();
  window.addEventListener('scroll', updateNavbarState, { passive: true });

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function () {
      var isOpen = navMenu.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });
  }

  /* ---------- 3. CLOSE MOBILE MENU ON LINK CLICK ---------- */
  var navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      if (navMenu.classList.contains('open')) {
        navMenu.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  });

  /* ---------- 4. SCROLL-REVEAL ANIMATIONS ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    // Fallback for very old browsers: just show everything.
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- 5. BACK-TO-TOP BUTTON ---------- */
  var backToTop = document.getElementById('backToTop');
  if (backToTop) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 500) {
        backToTop.classList.add('visible');
      } else {
        backToTop.classList.remove('visible');
      }
    }, { passive: true });

    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- 6. FAQ ACCORDION ---------- */
  var faqQuestions = document.querySelectorAll('.faq-question');
  faqQuestions.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var expanded = btn.getAttribute('aria-expanded') === 'true';
      var answer = btn.nextElementSibling;

      // Close all other open items (single-open accordion behaviour).
      faqQuestions.forEach(function (otherBtn) {
        if (otherBtn !== btn) {
          otherBtn.setAttribute('aria-expanded', 'false');
          otherBtn.nextElementSibling.style.maxHeight = null;
        }
      });

      btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      answer.style.maxHeight = expanded ? null : answer.scrollHeight + 'px';
    });
  });

  /* ---------- 7. OPENING HOURS — LIVE STATUS ---------- */
  var hoursStatus = document.getElementById('hoursStatus');
  if (hoursStatus) {
    var now = new Date();
    var minutesNow = now.getHours() * 60 + now.getMinutes();
    var openMinutes = 11 * 60;        // 11:00 AM
    var closeMinutes = 23 * 60 + 30;  // 11:30 PM

    if (minutesNow >= openMinutes && minutesNow < closeMinutes) {
      var minsLeft = closeMinutes - minutesNow;
      hoursStatus.textContent = 'Open now — closes in ' + Math.floor(minsLeft / 60) + 'h ' + (minsLeft % 60) + 'm';
      hoursStatus.style.color = '#8fd48a';
    } else {
      hoursStatus.textContent = 'Currently closed — opens today at 11:00 AM';
    }
  }

  /* ---------- 8. RESERVATION FORM VALIDATION ---------- */
  var form = document.getElementById('reservationForm');
  var successEl = document.getElementById('formSuccess');

  // Prevent selecting a past date in the date picker.
  var dateInput = document.getElementById('resDate');
  if (dateInput) {
    var today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
  }

  function showError(fieldId, message) {
    var errorEl = document.getElementById('err-' + fieldId);
    if (errorEl) errorEl.textContent = message;
  }

  function clearErrors() {
    document.querySelectorAll('.form-error').forEach(function (el) {
      el.textContent = '';
    });
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearErrors();
      if (successEl) successEl.textContent = '';

      var isValid = true;

      var name = document.getElementById('resName').value.trim();
      if (name.length < 2) {
        showError('resName', 'Please enter your full name.');
        isValid = false;
      }

      var phone = document.getElementById('resPhone').value.trim();
      if (!/^[0-9]{10}$/.test(phone)) {
        showError('resPhone', 'Enter a valid 10-digit phone number.');
        isValid = false;
      }

      var date = document.getElementById('resDate').value;
      if (!date) {
        showError('resDate', 'Please select a date.');
        isValid = false;
      }

      var time = document.getElementById('resTime').value;
      if (!time) {
        showError('resTime', 'Please select a time.');
        isValid = false;
      }

      var guests = document.getElementById('resGuests').value;
      if (!guests) {
        showError('resGuests', 'Please select the number of guests.');
        isValid = false;
      }

      if (!isValid) return;

      // No backend is wired up in this static build — this is where a
      // fetch() call to your booking API or email service would go.
      // For now we confirm locally and reset the form.
      if (successEl) {
        successEl.textContent = 'Thank you, ' + name + '! Your table request for ' + guests + ' guests has been received. We will call you shortly to confirm.';
      }
      form.reset();
    });
  }

  /* ---------- 9. FOOTER YEAR ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

});
