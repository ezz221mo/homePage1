/* ================================
   app.js — Interactions for WeCan/EduSpark
   Author: M365 Copilot (for Ezzeldin)
   ================================ */

/* مساعد صغير لاختيار العناصر */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/* ========== 1) ظلّ للـ Navbar عند السكrol ========== */
(function navbarShadowOnScroll() {
  const nav = $('nav');
  if (!nav) return;
  const toggle = () => {
    if (window.scrollY > 10) {
      nav.style.boxShadow = '0 6px 18px rgba(0,0,0,0.06)';
      nav.style.background = 'var(--white)';
    } else {
      nav.style.boxShadow = 'none';
      nav.style.background = 'var(--bg-cream)';
    }
  };
  toggle();
  window.addEventListener('scroll', toggle, { passive: true });
})();

/* ========== 2) Smooth Scroll للروابط الداخلية ========== */
(function smoothScroll() {
  $$('.nav-links a[href^="#"], a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
})();

/* ========== 3) عدّادات متحركة في الإحصائيات ========== 
   - ضيف data-count على عناصر الأرقام (اختياري)
   مثال:
   <h2 class="counter" data-count="98" data-suffix="%">0%</h2>
   لو مش موجودة data-count هنحاول نستخرج الرقم من النص نفسه.
*/
(function animatedCounters() {
  const counters = $$('.stats .stat-card h2, .counter');
  if (!counters.length) return;

  const parseNumberFromText = (t) => {
    // يحوّل 5,000+ → 5000  |  20,000+ → 20000  |  98% → 98
    const num = (t || '').replace(/[^\d.]/g, '');
    return Number(num || 0);
  };

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      obs.unobserve(el);

      const target = el.dataset.count ? Number(el.dataset.count) : parseNumberFromText(el.textContent);
      const suffix = el.dataset.suffix || (el.textContent.includes('%') ? '%' : (el.textContent.includes('+') ? '+' : ''));
      const duration = 1200; // ms
      const start = performance.now();

      const step = (now) => {
        const p = Math.min(1, (now - start) / duration);
        const value = Math.floor(target * p).toLocaleString();
        el.textContent = `${value}${suffix}`;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.35 });

  counters.forEach(c => observer.observe(c));
})();

/* ========== 4) انيميشن ظهور للعناصر عند الدخول للشاشة ========== */
(function revealOnScroll() {
  const revealables = [
    '.feature-card',
    '.course-card',
    '.student-card',
    '.expert-card',
    '.stats .stat-card'
  ];
  const nodes = $$(revealables.join(', '));
  if (!nodes.length) return;

  nodes.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity .6s ease, transform .6s ease';
  });

  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
      obs.unobserve(el);
    });
  }, { threshold: 0.2 });

  nodes.forEach(n => io.observe(n));
})();

/* ========== 5) Lazy Loading للصور ========== */
(function lazyImages() {
  const imgs = $$('img');
  if (!imgs.length) return;

  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const img = entry.target;
      // لو الصورة جاهزة خلاص
      if (img.complete && img.naturalWidth) {
        obs.unobserve(img);
        return;
      }
      // نضمن loading="lazy"
      if (!img.getAttribute('loading')) img.setAttribute('loading', 'lazy');
      // Fade-in لطيف
      img.style.opacity = '0';
      img.style.transition = 'opacity .6s ease';
      img.addEventListener('load', () => {
        img.style.opacity = '1';
      }, { once: true });
      obs.unobserve(img);
    });
  }, { rootMargin: '120px 0px' });

  imgs.forEach(img => io.observe(img));
})();

/* ========== 6) Toast/إشعار بسيط ========== */
const Toast = (() => {
  let container;
  function ensureContainer() {
    if (container) return container;
    container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.bottom = '20px';
    container.style.right = '20px';
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.gap = '10px';
    container.style.zIndex = '9999';
    document.body.appendChild(container);
    return container;
  }
  function show(msg, type = 'success', timeout = 2500) {
    const c = ensureContainer();
    const el = document.createElement('div');
    el.textContent = msg;
    el.style.padding = '12px 16px';
    el.style.borderRadius = '12px';
    el.style.boxShadow = '0 10px 25px rgba(0,0,0,.15)';
    el.style.color = '#fff';
    el.style.fontSize = '14px';
    el.style.background = type === 'error' ? '#ef4444' : '#10b981';
    el.style.opacity = '0';
    el.style.transform = 'translateY(10px)';
    el.style.transition = 'opacity .2s ease, transform .2s ease';
    c.appendChild(el);
    requestAnimationFrame(() => {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    });
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(10px)';
      setTimeout(() => el.remove(), 220);
    }, timeout);
  }
  return { show };
})();

/* ========== 7) زر Enroll Now → إشعار + محاكاة إضافة للسلة ========== */
(function enrollButtons() {
  $$('.course-card .course-footer button').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.course-card');
      const title = $('.course-content h3', card)?.textContent?.trim() || 'Course';
      Toast.show(`✅ Enrolled in: ${title}`);
      // تقدر هنا تبعت طلب حقيقي لـ API لو متاح
    });
  });
})();

/* ========== 8) زر الميكروفون (Voice Assistant) ========== */
(function voiceAssistantMock() {
  const btn = $('.voice-btn');
  if (!btn) return;
  let busy = false;
  btn.addEventListener('click', () => {
    if (busy) return;
    busy = true;
    btn.style.opacity = '0.8';
    btn.style.pointerEvents = 'none';
    Toast.show('🎙️ Voice Assistant: Coming soon…', 'success', 2200);
    setTimeout(() => {
      btn.style.opacity = '1';
      btn.style.pointerEvents = 'auto';
      busy = false;
    }, 2200);
  });
})();

/* ========== 9) Favorite (❤️) للدورات + LocalStorage ========== */
(function favoritesForCourses() {
  const KEY = 'fav_courses_v1';

  function loadFavs() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); }
    catch { return []; }
  }
  function saveFavs(arr) { localStorage.setItem(KEY, JSON.stringify(arr)); }

  const favs = new Set(loadFavs());

  $$('.course-card').forEach((card, i) => {
    // بنحدد ID للكارت
    const id = card.dataset.id || `course_${i}`;
    card.dataset.id = id;

    // زر/أيقونة المفضلة
    let heart = $('.fav-toggle', card);
    if (!heart) {
      heart = document.createElement('button');
      heart.className = 'fav-toggle';
      heart.setAttribute('aria-label', 'Add to favorites');
      heart.innerHTML = '❤';
      // تنسيق بسيط
      heart.style.position = 'absolute';
      heart.style.bottom = '12px';
      heart.style.right = '60px';
      heart.style.background = 'rgba(255,255,255,0.9)';
      heart.style.border = '1px solid #eee';
      heart.style.borderRadius = '20px';
      heart.style.padding = '6px 10px';
      heart.style.cursor = 'pointer';
      heart.style.boxShadow = '0 6px 16px rgba(0,0,0,.08)';
      $('.course-image', card)?.appendChild(heart);
    }

    const applyState = () => {
      if (favs.has(id)) {
        heart.style.color = '#e11d48';
        heart.style.transform = 'scale(1.05)';
        heart.title = 'Remove from favorites';
      } else {
        heart.style.color = '#666';
        heart.style.transform = 'scale(1)';
        heart.title = 'Add to favorites';
      }
    };
    applyState();

    heart.addEventListener('click', (e) => {
      e.stopPropagation();
      if (favs.has(id)) {
        favs.delete(id);
        Toast.show('💔 Removed from favorites', 'error');
      } else {
        favs.add(id);
        Toast.show('❤️ Added to favorites');
      }
      saveFavs([...favs]);
      applyState();
    });
  });
})();

/* ========== 10) تأثير الكتابة في شات Sparky ========== */
(function sparkyTyping() {
  // نبحث عن آخر بالونة رد من البوت
  const botBubble = $$('.chat-container .chat-bubble').find(el => !el.classList.contains('user-q'));
  if (!botBubble) return;
  const fullText = botBubble.textContent.trim().replace(/^"|"$/g, '');
  botBubble.textContent = '';
  let i = 0;
  const type = () => {
    botBubble.textContent = fullText.slice(0, i) + (i % 3 === 0 ? '|' : '');
    i++;
    if (i <= fullText.length) {
      setTimeout(type, 18); // سرعة الكتابة
    } else {
      botBubble.textContent = fullText; // إزالة المؤشر
    }
  };
  setTimeout(type, 400);
})();

/* ========== 11) زر رجوع للأعلى ========== */
(function backToTop() {
  const btn = document.createElement('button');
  btn.textContent = '↑';
  btn.setAttribute('aria-label', 'Back to top');
  Object.assign(btn.style, {
    position: 'fixed',
    bottom: '24px',
    left: '24px',
    width: '42px',
    height: '42px',
    borderRadius: '50%',
    background: 'var(--primary-green)',
    color: '#fff',
    border: 'none',
    cursor: 'pointer',
    boxShadow: '0 10px 20px rgba(0,0,0,.15)',
    display: 'none',
    zIndex: '9999'
  });
  document.body.appendChild(btn);

  const toggle = () => {
    btn.style.display = (window.scrollY > 400) ? 'grid' : 'none';
    btn.style.placeItems = 'center';
  };
  window.addEventListener('scroll', toggle, { passive: true });
  toggle();

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* ========== 12) تبديل الثيم (فاتح/داكن) — اختياري ========== 
   - هينشئ زر صغير في الـ navbar.
*/
(function themeToggle() {
  const nav = $('nav');
  if (!nav) return;

  const KEY = 'theme_pref_v1';
  const saved = localStorage.getItem(KEY) || 'light';
  document.documentElement.dataset.theme = saved;

  const btn = document.createElement('button');
  btn.className = 'theme-toggle';
  btn.textContent = saved === 'dark' ? '🌙' : '☀️';
  Object.assign(btn.style, {
    background: '#f0efe9',
    border: 'none',
    padding: '8px 12px',
    borderRadius: '20px',
    cursor: 'pointer'
  });

  const links = $('.nav-links', nav);
  (links || nav).appendChild(btn);

  const applyTheme = (mode) => {
    document.documentElement.dataset.theme = mode;
    btn.textContent = mode === 'dark' ? '🌙' : '☀️';
    localStorage.setItem(KEY, mode);
    // تعديل قيم ألوان بسيطة لو الثيم داكن
    if (mode === 'dark') {
      document.documentElement.style.setProperty('--bg-cream', '#0f172a'); // slate-900
      document.documentElement.style.setProperty('--text-black', '#e5e7eb');
      document.body.style.backgroundColor = 'var(--bg-cream)';
      document.body.style.color = 'var(--text-black)';
    } else {
      document.documentElement.style.setProperty('--bg-cream', '#f9f8f3');
      document.documentElement.style.setProperty('--text-black', '#333333');
      document.body.style.backgroundColor = 'var(--bg-cream)';
      document.body.style.color = 'var(--text-black)';
    }
  };
  applyTheme(saved);

  btn.addEventListener('click', () => {
    const next = (document.documentElement.dataset.theme === 'dark') ? 'light' : 'dark';
    applyTheme(next);
  });
})();

/* ========== 13) قوائم موبايل (هامبرجر) — اختياري ========== 
   - لو حبيت زر من HTML حط: <button class="hamburger">☰</button>
*/
(function mobileMenuOptional() {
  const nav = $('nav');
  const links = $('.nav-links', nav);
  if (!nav || !links) return;

  // إنشاء زر لو مش موجود
  let burger = $('.hamburger', nav);
  if (!burger) {
    burger = document.createElement('button');
    burger.className = 'hamburger';
    burger.textContent = '☰';
    Object.assign(burger.style, {
      background: '#f0efe9',
      border: 'none',
      padding: '8px 12px',
      borderRadius: '8px',
      cursor: 'pointer',
      display: 'none'
    });
    nav.insertBefore(burger, links);
  }

  // إظهار الزر على الشاشات الصغيرة
  const mq = window.matchMedia('(max-width: 992px)');
  const update = () => {
    burger.style.display = mq.matches ? 'block' : 'none';
    if (!mq.matches) {
      links.style.display = 'flex';
    } else {
      links.style.display = 'none';
    }
  };
  update();
  mq.addEventListener('change', update);

  burger.addEventListener('click', () => {
    const isOpen = links.style.display === 'flex';
    links.style.display = isOpen ? 'none' : 'flex';
    links.style.flexDirection = 'column';
    links.style.gap = '14px';
    links.style.background = 'var(--white)';
    links.style.position = 'absolute';
    links.style.right = '5%';
    links.style.top = '70px';
    links.style.padding = '16px';
    links.style.border = '1px solid #eee';
    links.style.borderRadius = '12px';
    links.style.boxShadow = '0 10px 24px rgba(0,0,0,.12)';
  });
})(); 

