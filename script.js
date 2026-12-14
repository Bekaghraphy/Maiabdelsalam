/* ==========================================================================
   بورتفوليو سناء عبد السلام عبد الله — جافاسكريبت بسيطة بدون أي مكتبات.
   1) تبديل اللغة (عربي / إنجليزي) مع قلب اتجاه الصفحة.
   2) تبديل الوضع النهاري / الليلي.
   3) ظهور العناصر عند التمرير + عدّاد الأرقام.
   لو الجافاسكريبت مقفولة: النسخة العربية بتظهر كاملة، وكل حاجة مقروءة.
   ========================================================================== */
(function () {
  var root = document.documentElement;
  var langBtn = document.getElementById('langBtn');
  var langTxt = document.getElementById('langBtnTxt');
  var themeBtn = document.getElementById('themeBtn');
  var themeTxt = document.getElementById('themeBtnTxt');
  var metaTheme = document.querySelector('meta[name="theme-color"]');
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  var TEXT = {
    ar: {
      title: 'سناء عبد السلام عبد الله — معلقة صوتية وكاتبة محتوى ومقدمة برامج',
      lang: 'English', langAria: 'Switch to English',
      dark: 'الوضع الليلي', light: 'الوضع النهاري',
      themeAriaDark: 'الوضع الليلي', themeAriaLight: 'الوضع النهاري'
    },
    en: {
      title: 'Sanaa AbdelSalam Abdullah — Voice-over Artist, Content Writer & Presenter',
      lang: 'عربي', langAria: 'Switch to Arabic',
      dark: 'Dark mode', light: 'Light mode',
      themeAriaDark: 'Switch to dark mode', themeAriaLight: 'Switch to light mode'
    }
  };

  function store(key, value) {
    try { localStorage.setItem(key, value); } catch (e) {}
  }

  function currentLang() {
    return root.getAttribute('data-lang') === 'en' ? 'en' : 'ar';
  }

  function currentTheme() {
    var t = root.getAttribute('data-theme');
    if (t === 'dark' || t === 'light') { return t; }
    return (mq && mq.matches) ? 'dark' : 'light';
  }

  function paintLabels() {
    var lang = currentLang();
    var theme = currentTheme();
    var s = TEXT[lang];

    if (langTxt) { langTxt.textContent = s.lang; }
    if (langBtn) {
      langBtn.setAttribute('aria-label', s.langAria);
      langBtn.title = s.langAria;
      langBtn.setAttribute('aria-pressed', lang === 'en' ? 'true' : 'false');
    }
    if (themeTxt) { themeTxt.textContent = theme === 'dark' ? s.light : s.dark; }
    if (themeBtn) {
      var aria = theme === 'dark' ? s.themeAriaLight : s.themeAriaDark;
      themeBtn.setAttribute('aria-label', aria);
      themeBtn.title = aria;
      themeBtn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    }
    document.title = s.title;
    if (metaTheme) { metaTheme.setAttribute('content', theme === 'dark' ? '#0D1512' : '#FFFBF4'); }
  }

  /* ------------------------------------------------------------------ الحركات */

  var reveal = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  var nums = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
  var io = null;

  function showAll() {
    reveal.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* أي عنصر بقى على الشاشة بعد تبديل اللغة يظهر فورًا (مش يستنى تمرير) */
  function showOnScreen() {
    var h = window.innerHeight || 800;
    reveal.forEach(function (el) {
      if (el.classList.contains('is-in')) { return; }
      var r = el.getBoundingClientRect();
      if (r.top < h * 0.95 && r.bottom > 0) { el.classList.add('is-in'); }
    });
  }

  function finalize(el) {
    el.textContent = (el.getAttribute('data-count') || '') + (el.getAttribute('data-suffix') || '');
  }

  function countUp(el) {
    var target = parseFloat(el.getAttribute('data-count')) || 0;
    var from = parseFloat(el.getAttribute('data-from')) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    var duration = 1500;
    var start = null;
    var done = false;

    function finish() { if (!done) { done = true; finalize(el); } }

    function frame(now) {
      if (start === null) { start = now; }
      var p = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(from + (target - from) * eased) + suffix;
      if (p < 1) { requestAnimationFrame(frame); } else { finish(); }
    }

    requestAnimationFrame(frame);
    setTimeout(finish, duration + 900); /* شبكة أمان: الرقم النهائي دايمًا */
  }

  var reduce = mq && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduce || !('IntersectionObserver' in window)) {
    showAll();
    nums.forEach(finalize);
  } else {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    reveal.forEach(function (el) { io.observe(el); });

    var ioNum = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          countUp(entry.target);
          ioNum.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    nums.forEach(function (el) {
      el.setAttribute('aria-label', (el.getAttribute('data-count') || '') + (el.getAttribute('data-suffix') || ''));
      ioNum.observe(el);
    });
  }

  /* --------------------------------------------------------------- التبديلات */

  function setLang(lang) {
    var y = window.pageYOffset;
    root.setAttribute('data-lang', lang);
    root.setAttribute('lang', lang);
    root.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    store('sanaa-lang', lang);
    paintLabels();
    showOnScreen();
    window.scrollTo(0, y);
  }

  function setTheme(theme) {
    root.setAttribute('data-theme', theme);
    store('sanaa-theme', theme);
    paintLabels();
  }

  if (langBtn) {
    langBtn.addEventListener('click', function () {
      setLang(currentLang() === 'ar' ? 'en' : 'ar');
    });
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      setTheme(currentTheme() === 'dark' ? 'light' : 'dark');
    });
  }

  if (mq) {
    var onSystemTheme = function () {
      if (!root.getAttribute('data-theme')) { paintLabels(); }
    };
    if (mq.addEventListener) { mq.addEventListener('change', onSystemTheme); }
    else if (mq.addListener) { mq.addListener(onSystemTheme); }
  }

  paintLabels();
})();
