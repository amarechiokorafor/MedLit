// MedLit: languages. The page is written in English; this file swaps the
// words when someone picks another language, and puts them back again.
//
// TO TURN A LANGUAGE ON once a fluent speaker has checked it, change its
// live: false to live: true, and bump ?v= on every page. The menu appears
// by itself as soon as one language besides English is on.
//
// TO CHECK A LANGUAGE that is still off, open medliterate.org/?languages=all
// The menu then shows all of them, in that browser tab only.
//
// The words are in lang/es.json and so on. Do not edit those by hand: they
// are made from translations/MedLit Translations.xlsx. See README.md.
var MedLit = (function () {
  var LANGS = [
    { code: 'en', name: 'English', flag: 'us', live: true },
    { code: 'es', name: 'Español', flag: 'es', live: false },
    { code: 'vi', name: 'Tiếng Việt', flag: 'vn', live: false },
    { code: 'tr', name: 'Türkçe', flag: 'tr', live: false },
    { code: 'fa', name: 'فارسی', flag: 'ir', live: false, rtl: true }
  ];

  var root = document.documentElement;
  var version = (document.currentScript && document.currentScript.src.split('?')[1]) || '';
  var now = 'en', words = null, loose = null, blanks = [], undo = [], listeners = [], books = {};

  function each(list, fn) { Array.prototype.forEach.call(list, fn); }
  // Storage can be blocked; the site then simply forgets.
  function read(where, k) { try { return window[where].getItem(k); } catch (e) { return null; } }
  function write(where, k, v) { try { window[where].setItem(k, v); } catch (e) { /* forgets */ } }

  var ask = /[?&]languages=(\w+)/.exec(location.search);
  if (ask) write('sessionStorage', 'medlit-check', ask[1] === 'all' ? 'yes' : 'no');
  var checking = read('sessionStorage', 'medlit-check') === 'yes';
  var open = LANGS.filter(function (l) { return l.live || checking; });
  function find(code) { return open.filter(function (l) { return l.code === code; })[0]; }

  // ---------------------------------------------------------------- words
  // The same tidying as key() in translations/build.py. Keep the two alike.
  function key(s) {
    return s.replace(/[\u00a0\s]+/g, ' ').replace(/[\u2011\u2013]/g, '-')
      .replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').trim();
  }
  function has(book, k) { return Object.prototype.hasOwnProperty.call(book, k); }
  function trim(s) { return s.replace(/\.$/, ''); }

  // Digits and separators the way the language writes them. Spanish here
  // means Spanish in the United States: 2,098, not 2.098.
  var LOCALE = { es: 'es-US', vi: 'vi', tr: 'tr', fa: 'fa-IR-u-ca-gregory' };
  function number(n) {
    return now === 'en' ? n.toLocaleString('en-US') : n.toLocaleString(LOCALE[now] || now);
  }
  function plain(s) {   // "12" or "2,098", nothing else
    return /^\+?\d{1,3}(,\d{3})*$|^\+?\d+$/.test(s)
      ? s.replace(/[\d,]+/, function (d) { return number(+d.replace(/,/g, '')); }) : null;
  }

  // One English line in, its translation out, or null.
  function lookup(text) {
    var k = key(text);
    if (!k || !words) return null;
    if (has(words, k)) return words[k];
    // The same words with or without the full stop at the end.
    if (/[^.]\.$/.test(k) && has(words, trim(k))) {
      return words[trim(k)] + (/[.!?؟]$/.test(words[trim(k)]) ? '' : '.');
    }
    if (has(words, k + '.')) return trim(words[k + '.']);
    if (has(loose, k.toLowerCase())) return loose[k.toLowerCase()];
    var hit = null;
    blanks.some(function (b) {
      var m = b.match.exec(k);
      if (m) hit = b.say.replace(/\{(\w)\}/g, function (all, c) {
        var v = m[b.names.indexOf(c) + 1];
        return plain(v) || v;
      });
      return m;
    });
    return hit || plain(k);
  }

  // For lines written by a script: t('You got {s} of 10.', { s: 7 })
  function t(english, fill) {
    var line = (now !== 'en' && lookup(english)) || english;
    return line.replace(/\{(\w)\}/g, function (all, c) {
      var v = fill && fill[c];
      return v === undefined ? all : typeof v === 'number' ? number(v) : v;
    });
  }

  function date(iso, how) {
    var d = iso.slice(0, 10).split('-');
    return new Date(Date.UTC(d[0], d[1] - 1, d[2])).toLocaleDateString(LOCALE[now] || now,
      how === 'short' ? { month: 'short', day: 'numeric', timeZone: 'UTC' } : { dateStyle: 'long', timeZone: 'UTC' });
  }

  // ----------------------------------------------------------------- page
  var SKIP = 'script,style,noscript,template,[translate="no"],[data-own]';
  var ATTRS = ['aria-label', 'placeholder', 'alt', 'data-short'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
    'August', 'September', 'October', 'November', 'December'];

  function setText(node, line) {
    var was = node.data, will = /^\s*/.exec(was)[0] + line + /\s*$/.exec(was)[0];
    if (will === was) return;
    node.data = will;
    undo.push(function () { if (node.data === will) node.data = was; });
  }
  function words_in(node) { return node.nodeType === 3 ? /\S/.test(node.data) :
    node.nodeType === 1 && node.getAttribute('aria-hidden') !== 'true' && /\S/.test(node.textContent); }

  // A sentence with links or bold words in it. {0}…{/0} in the translation
  // says where each of them goes; the elements themselves are kept, so
  // nothing attached to them is lost.
  function rebuild(el, line) {
    var before = Array.prototype.slice.call(el.childNodes);
    var kids = before.filter(function (n) { return n.nodeType === 1 && words_in(n); });
    var parts = line.split(/\{(\d+)\}([\s\S]*?)\{\/\1\}/);
    var marks = (parts.length - 1) / 3;
    var kidsPlain = kids.every(function (n) { return /^(SPAN|TIME|EM|STRONG)$/.test(n.tagName); });
    if (marks ? marks !== kids.length : !kidsPlain) return false;
    var texts = kids.map(function (k) { return Array.prototype.slice.call(k.childNodes); });
    el.textContent = '';
    for (var i = 0; i < parts.length; i += 3) {
      if (parts[i]) el.appendChild(document.createTextNode(parts[i]));
      if (i + 1 < parts.length) {
        var kid = kids[+parts[i + 1]];
        kid.textContent = parts[i + 2];
        el.appendChild(kid);
      }
    }
    var mine = el.firstChild;
    undo.push(function () {
      if (mine.parentNode !== el) return;     // a script has rewritten it since
      el.textContent = '';
      kids.forEach(function (k, n) {
        k.textContent = '';
        texts[n].forEach(function (c) { k.appendChild(c); });
      });
      before.forEach(function (n) { el.appendChild(n); });
    });
    return true;
  }

  function translate(node) {
    if (node.nodeType === 3) {
      var line = lookup(node.data);
      var my = !line && /^([A-Z][a-z]+) (\d{4})(:?)$/.exec(key(node.data));
      if (my && MONTHS.indexOf(my[1]) >= 0) {
        line = new Date(Date.UTC(my[2], MONTHS.indexOf(my[1]), 1)).toLocaleDateString(LOCALE[now] || now,
          { month: 'long', year: 'numeric', timeZone: 'UTC' }) + my[3];
      }
      if (line) setText(node, line.replace(/\{\/?\d+\}/g, ''));
      return;
    }
    if (node.nodeType !== 1 || node.matches(SKIP)) return;

    ATTRS.forEach(function (a) {
      var was = node.getAttribute(a), will = was && lookup(was);
      if (!will) return;
      node.setAttribute(a, will);
      undo.push(function () { if (node.getAttribute(a) === will) node.setAttribute(a, was); });
    });

    var kids = Array.prototype.filter.call(node.childNodes, words_in);
    // More than one piece: try the sentence as a whole first.
    if (kids.length > 1 && kids.some(function (n) { return n.nodeType === 3; })) {
      var whole = lookup(kids.map(function (n) { return n.nodeType === 3 ? n.data : n.textContent; }).join(''));
      if (whole && rebuild(node, whole)) return;
    }
    if (node.tagName === 'TIME' && node.getAttribute('datetime') && !lookup(node.textContent)) {
      if (kids.length === 1 && kids[0].nodeType === 3) {
        setText(kids[0], date(node.getAttribute('datetime'), node.getAttribute('data-fmt')));
      }
      return;
    }
    each(Array.prototype.slice.call(node.childNodes), translate);
  }

  // Anything a script adds later is translated as it arrives.
  var watcher = window.MutationObserver && new MutationObserver(function (list) {
    var fresh = [];
    list.forEach(function (m) { each(m.addedNodes, function (n) { fresh.push(n); }); });
    fresh.forEach(function (n) {
      var p = n.parentElement;
      if (p && document.body.contains(n) && !p.closest(SKIP)) translate(n);
    });
    watcher.takeRecords();
  });

  // The partner panels name their languages in English.
  function languageNames() {
    if (!window.Intl || !Intl.DisplayNames) return;
    var names = new Intl.DisplayNames([LOCALE[now] || now], { type: 'language' });
    LANGS.forEach(function (l) {
      var e = new Intl.DisplayNames(['en'], { type: 'language' }).of(l.code), n = names.of(l.code);
      if (!has(words, e)) words[e] = n.charAt(0).toLocaleUpperCase(now) + n.slice(1);
    });
  }

  function show(code) {
    if (watcher) watcher.disconnect();
    while (undo.length) undo.pop()();
    now = code;
    words = books[code] || null;
    loose = {}; blanks = [];
    var l = find(code);
    root.lang = code;
    root.dir = l && l.rtl ? 'rtl' : 'ltr';
    if (words) {
      languageNames();
      Object.keys(words).forEach(function (k) {
        var low = k.toLowerCase();
        if (!has(loose, low)) loose[low] = words[k];
        if (!/\{[a-z]\}/.test(k)) return;
        var names = [];
        blanks.push({ say: words[k], names: names, match: new RegExp('^' +
          k.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{(\w)\}/g, function (all, c) {
            names.push(c); return '(\\d[\\d,]*)'; }) + '$') });
      });
      translate(document.body);
      each(document.querySelectorAll('.quote__who'), function (who) {
        var p = document.createElement('p');
        p.className = 'quote__tr';
        p.textContent = t('Translated from English');
        who.parentNode.insertBefore(p, who);
        undo.push(function () { p.remove(); });
      });
      var title = document.title, h1 = document.querySelector('h1');
      if (h1 && title !== 'MedLit') {
        document.title = trim(h1.textContent.replace(/\s+/g, ' ').trim()) + ' | MedLit';
        undo.push(function () { document.title = title; });
      }
    }
    listeners.forEach(function (fn) { fn(code); });
    if (words && watcher) watcher.observe(document.body, { childList: true, subtree: true });
    root.classList.remove('tr-wait');
  }

  function book(code) {
    if (code === 'en' || books[code]) return Promise.resolve();
    return fetch('lang/' + code + '.json' + (version ? '?' + version : '')).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (b) { books[code] = b; });
  }
  var wanted = 'en';
  function pick(code, save) {
    wanted = code;
    return book(code).then(function () {
      if (wanted !== code) return;            // they have picked another since
      if (save) {
        // A language still being checked is only remembered in this tab.
        write(checking ? 'sessionStorage' : 'localStorage', 'medlit-lang', code);
      }
      show(code);
    }, function () { wanted = now; if (!save) show('en'); });
  }

  // ----------------------------------------------------------------- menu
  function flag(l, size) {
    var i = document.createElement('img');
    i.src = 'assets/flags/' + l.flag + '.png';
    i.alt = ''; i.width = i.height = size;
    return i;
  }
  function menu() {
    var bar = document.querySelector('.masthead__inner');
    if (!bar || open.length < 2) return;
    root.classList.add('has-langs');
    var box = document.createElement('div');
    box.className = 'lm';
    box.setAttribute('data-own', '');
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'lm__btn';
    b.setAttribute('aria-expanded', 'false');
    b.setAttribute('aria-controls', 'lm-list');
    var list = document.createElement('ul');
    list.id = 'lm-list'; list.className = 'lm__list'; list.hidden = true;
    list.setAttribute('role', 'list');
    function set(o) { list.hidden = !o; b.setAttribute('aria-expanded', o); }

    open.forEach(function (l) {
      var li = document.createElement('li'), x = document.createElement('button');
      x.type = 'button'; x.lang = l.code; x.dir = l.rtl ? 'rtl' : 'ltr';
      x.appendChild(flag(l, 28));
      x.appendChild(document.createTextNode(l.name));
      x.addEventListener('click', function () { set(false); b.focus(); pick(l.code, true); });
      li.appendChild(x); list.appendChild(li);
    });
    b.addEventListener('click', function () { set(list.hidden); });
    document.addEventListener('click', function (e) { if (!box.contains(e.target)) set(false); });
    box.addEventListener('focusout', function (e) {
      if (e.relatedTarget && !box.contains(e.relatedTarget)) set(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !list.hidden) { set(false); b.focus(); }
    });
    function draw() {
      var l = find(now);
      b.textContent = '';
      b.appendChild(flag(l, 24));
      var s = document.createElement('b');
      s.textContent = l.code.toUpperCase();
      b.appendChild(s);
      b.setAttribute('aria-label', t('Language') + ': ' + l.name);
      each(list.querySelectorAll('button'), function (x) {
        if (x.lang === now) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current');
      });
    }
    listeners.push(draw);
    draw();
    box.appendChild(b); box.appendChild(list);
    bar.appendChild(box);
  }

  // Runs after every script on the page has built its part.
  document.addEventListener('DOMContentLoaded', function () {
    menu();
    var saved = (checking && read('sessionStorage', 'medlit-lang')) || read('localStorage', 'medlit-lang');
    if (saved && saved !== 'en' && find(saved)) pick(saved);
    else { root.lang = 'en'; root.dir = 'ltr'; root.classList.remove('tr-wait'); }
  });

  return {
    t: t, number: number, langs: LANGS,
    lang: function () { return now; },
    isOpen: function (code) { return !!find(code); },
    onChange: function (fn) { listeners.push(fn); },
    // A short movement on one element. Does nothing for people who asked
    // their device for less motion.
    move: function (el, frames, ms, done) {
      var still = !el || !el.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (still) { if (done) done(); return; }
      var a = el.animate(frames, { duration: ms || 300, easing: 'cubic-bezier(.16, 1, .3, 1)' });
      if (done) a.onfinish = done;
    },
    // Runs change() and slides the box from its old height to its new one.
    resize: function (box, change) {
      var from = box.offsetHeight;
      change();
      var to = box.offsetHeight;
      if (from && to && from !== to) MedLit.move(box, [{ height: from + 'px', overflow: 'clip' }, { height: to + 'px', overflow: 'clip' }], 420);
    }
  };
})();
