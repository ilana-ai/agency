/* ilana-ai.agency - התנהגות המעטפת. פותח וסוגר את התפריט במובייל. */
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (!toggle || !nav) return;

  /* תת-תפריטים: במובייל סגורים, ולחיצה על הכותרת פותחת וסוגרת במקום לנווט */
  var dds = nav.querySelectorAll('.nav-dd');
  var narrow = window.matchMedia('(max-width: 768px)');
  function setDd(dd, open) {
    dd.classList.toggle('dd-open', open);
    var sub = dd.querySelector('.nav-dd-sub');
    if (sub) sub.classList.remove('sub-open');
    var top = dd.querySelector('.nav-dd-top');
    if (narrow.matches) top.setAttribute('aria-expanded', open ? 'true' : 'false');
    else top.removeAttribute('aria-expanded');
  }
  function closeDds() { Array.prototype.forEach.call(dds, function (d) { setDd(d, false); }); }
  closeDds();

  /* לחיצת עכבר לא משאירה מיקוד על הכותרת, כדי ששני תת-תפריטים לא יישארו פתוחים יחד */
  nav.addEventListener('mousedown', function (e) {
    if (e.target.closest && e.target.closest('.nav-dd-label, .nav-dd-top')) e.preventDefault();
  });

  function setOpen(open) {
    closeDds();
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  toggle.addEventListener('click', function () {
    setOpen(!nav.classList.contains('open'));
  });

  /* לחיצה על קישור סוגרת את התפריט */
  nav.addEventListener('click', function (e) {
    var label = e.target.closest ? e.target.closest('.nav-dd-label') : null;
    if (label) { label.parentNode.classList.toggle('sub-open'); return; }
    var top = e.target.closest ? e.target.closest('.nav-dd-top') : null;
    if (top && narrow.matches) {
      e.preventDefault();
      var dd = top.parentNode, was = dd.classList.contains('dd-open');
      closeDds();
      setDd(dd, !was);
      return;
    }
    if (e.target.tagName === 'A') setOpen(false);
  });

  /* Escape סוגר, והמיקוד חוזר לכפתור */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setOpen(false);
      toggle.focus();
    }
  });

  /* חזרה לדסקטופ מנקה מצב פתוח שנשאר מהמובייל */
  var wide = window.matchMedia('(min-width: 769px)');
  (wide.addEventListener ? wide.addEventListener.bind(wide, 'change') : wide.addListener.bind(wide))(
    function (e) { if (e.matches) setOpen(false); }
  );
})();

/* הפס הנדבק של עמוד הפודקאסט.
   הוא גלוי מהרגע הראשון (הוראת אילנה) - אין סף גלילה.
   מה שנשאר ל-JS הוא למדוד את גובהו ולשמור מקום בתחתית העמוד,
   כדי שהפוטר לא יישב מתחתיו. הפס מתקפל במובייל, ולכן המדידה חיה. */
(function () {
  var bar = document.querySelector('.snap');
  if (!bar) return;

  function reserve() {
    document.documentElement.style.setProperty('--snap-h', bar.offsetHeight + 'px');
  }

  document.body.classList.add('has-snap');
  reserve();
  window.addEventListener('resize', reserve, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(reserve).observe(bar);
})();

/* כל קישור שמוביל לטופס - אחרי הקפיצה הסמן נכנס לשדה הראשון.
   בלעדיו הלחיצה נראית כאילו לא קרה כלום כשהטופס כבר על המסך -
   וזה בדיוק חוק-העל "אף פעם לא באוויר": כל לחיצה מקבלת פידבק מיידי. */
(function () {
  var form = document.getElementById('form');
  if (!form) return;
  var field = form.querySelector('input:not([type="checkbox"])');
  if (!field) return;

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#form"]');
    if (!a) return;
    /* מחכים שהגלילה תירגע, אחרת המיקוד עצמו קופץ וקוטע אותה */
    setTimeout(function () { field.focus({ preventScroll: true }); }, 620);
  });
})();

/* כפתור "פתחו הכל" בתמלול.
   הקיפול הוא ברירת המחדל כדי שרשימת הפרקונים תשמש גם כתוכן עניינים,
   אבל מי שרוצה לקרוא את הכל ברצף צריך לא לפתוח עשר פעמים. */
(function () {
  var btn = document.querySelector('.tr-all');
  if (!btn) return;
  var all = document.querySelectorAll('details.tr');
  if (!all.length) return;

  btn.addEventListener('click', function () {
    var open = btn.getAttribute('data-open') !== 'true';
    all.forEach(function (d) { d.open = open; });
    btn.setAttribute('data-open', open ? 'true' : 'false');
    btn.textContent = open ? 'סגרו הכל' : 'פתחו הכל';
  });
})();

/* תפריט הצד בעמוד ה-CRM: גלוי תמיד, ומדגיש את הסקשן הנוכחי */
(function () {
  var toc = document.querySelector('.crm-toc');
  if (!toc) return;
  var links = Array.prototype.slice.call(toc.querySelectorAll('a:not(.crm-toc-cta)'));
  var secs = links.map(function (a) {
    var h = document.getElementById(a.getAttribute('href').slice(1));
    return h ? (h.closest('section') || h) : null;
  });
  function spy() {
    var vh = window.innerHeight, cur = -1;
    secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < vh * 0.4) cur = i; });
    links.forEach(function (a, i) { a.classList.toggle('on', i === cur); });
  }
  links.forEach(function (a, i) {
    a.addEventListener('click', function (e) {
      if (!secs[i]) return;
      e.preventDefault();
      window.scrollTo({ top: secs[i].getBoundingClientRect().top + window.pageYOffset - 64, behavior: 'smooth' });
    });
  });
  var tab = toc.querySelector('.crm-toc-tab');
  if (tab) {
    var setClosed = function (c) {
      toc.classList.toggle('closed', c);
      document.documentElement.classList.toggle('toc-open', !c);
      tab.setAttribute('aria-expanded', c ? 'false' : 'true');
      tab.setAttribute('aria-label', c ? 'פתיחת התפריט' : 'קיפול התפריט');
      tab.querySelector('.arr').textContent = '›'; // חץ ימינה בשני המצבים (אילנה, 9.11.2026)
      try { localStorage.setItem('crmTocClosed', c ? '1' : '0'); } catch (e) {}
    };
    // בלפטופ צר (מתחת ל-1440) התפריט נפתח סגור, אלא אם הגולש כבר פתח אותו בעבר
    var saved = null;
    try { saved = localStorage.getItem('crmTocClosed'); } catch (e) {}
    var startClosed = saved === null ? window.innerWidth < 1440 : saved === '1';
    toc.classList.toggle('closed', startClosed);
    document.documentElement.classList.toggle('toc-open', !startClosed);
    tab.setAttribute('aria-expanded', startClosed ? 'false' : 'true');
    tab.setAttribute('aria-label', startClosed ? 'פתיחת התפריט' : 'קיפול התפריט');
    tab.querySelector('.arr').textContent = '›'; // חץ ימינה בשני המצבים (אילנה, 9.11.2026)
    tab.addEventListener('click', function () { setClosed(!toc.classList.contains('closed')); });
  }
  window.addEventListener('scroll', spy, { passive: true });
  window.addEventListener('resize', spy);
  spy();
})();

/* תפריט ה-CRM בנייד: כפתור בצד ימין של הפס העליון שפותח כרטיס עם כל הסקשנים. נבנה מהקישורים של תפריט הצד של המחשב, כדי שתהיה רשימה אחת לתחזק.
   בסקשן הפתיחה הכפתור שקוף, ומהרגע שהפתיחה נגללת מתחת לפס העליון הוא נהיה זהב */
(function () {
  var toc = document.querySelector('.crm-toc');
  var head = document.querySelector('.site-head .head-in');
  if (!toc || !head) return;
  var panel = document.createElement('nav'); panel.className = 'crm-mtoc-panel'; panel.id = 'crm-mtoc-panel'; panel.setAttribute('aria-label', 'תפריט ה-CRM');
  // הרשימה גוללת בתוך הכרטיס, ולצידה פס גלילה זהוב שמוצג תמיד, כדי שיהיה ברור שיש עוד סקשנים למטה (אילנה, 9.11.2026)
  var list = document.createElement('div'); list.className = 'crm-mtoc-list'; panel.appendChild(list);
  var bar = document.createElement('div'); bar.className = 'crm-mtoc-bar'; bar.setAttribute('aria-hidden', 'true');
  var thumb = document.createElement('i'); bar.appendChild(thumb); panel.appendChild(bar);
  Array.prototype.forEach.call(toc.querySelectorAll('a'), function (a) {
    var c = a.cloneNode(true);
    if (c.classList.contains('crm-toc-cta')) { c.className = 'cta'; } else { c.removeAttribute('class'); }
    list.appendChild(c);
  });
  function moveThumb() {
    var h = list.scrollHeight, v = list.clientHeight;
    bar.style.display = h > v + 1 ? '' : 'none';
    var track = bar.clientHeight, th = Math.max(28, track * v / h);
    thumb.style.height = th + 'px';
    thumb.style.transform = 'translateY(' + ((track - th) * (list.scrollTop / Math.max(1, h - v))) + 'px)';
  }
  list.addEventListener('scroll', moveThumb, { passive: true });
  window.addEventListener('resize', moveThumb);
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'crm-mtoc-btn';
  btn.textContent = toc.getAttribute('data-mlabel') || 'תפריט ה-CRM'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'crm-mtoc-panel');
  var dim = document.createElement('div'); dim.className = 'crm-mtoc-dim';
  head.appendChild(btn); head.appendChild(panel); document.body.appendChild(dim);
  function setOpen(o) { panel.classList.toggle('open', o); dim.classList.toggle('open', o); btn.setAttribute('aria-expanded', o ? 'true' : 'false'); if (o) moveThumb(); }
  btn.addEventListener('click', function () { setOpen(!panel.classList.contains('open')); });
  dim.addEventListener('click', function () { setOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  Array.prototype.forEach.call(panel.querySelectorAll('a:not(.cta)'), function (a) {
    a.addEventListener('click', function (e) {
      var h = document.getElementById(a.getAttribute('href').slice(1));
      setOpen(false);
      if (!h) return;
      e.preventDefault();
      var sec = h.closest('section') || h;
      window.scrollTo({ top: sec.getBoundingClientRect().top + window.pageYOffset - 64, behavior: 'smooth' });
    });
  });
  var hero = document.querySelector('.crm-hero');
  var secs = document.querySelectorAll('main > section'), last = secs[secs.length - 1];
  function tint() {
    var bar = document.querySelector('.site-head').getBoundingClientRect().bottom;
    var past = !hero || hero.getBoundingClientRect().bottom <= bar + 1;
    // גם בסקשן האחרון (ההזמנה לשיחה, עם כפתור השריון הזהוב) הכפתור חוזר להיות שקוף, ברגע שהסקשן נכנס למסך (אילנה, 9.11.2026)
    var atEnd = last && last !== hero && last.getBoundingClientRect().top < window.innerHeight;
    btn.classList.toggle('gold', past && !atEnd);
    document.documentElement.classList.toggle('crm-in-hero', !past);  // בנייד: עיגול הוואטסאפ מופיע רק אחרי הפתיחה
  }
  window.addEventListener('scroll', tint, { passive: true });
  window.addEventListener('resize', tint);
  tint();
})();
