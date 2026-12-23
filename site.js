// MedLit: one script, shared by every page. Each block below checks that its
// part of the page exists and does nothing if it does not. Without this file
// every word is still readable and every link still works.

// THE PHONE MENU.
(function () {
  var btn = document.querySelector('.menu'), nav = document.getElementById('topnav');
  if (!btn || !nav) return;
  function set(open) {
    nav.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', open);
  }
  btn.addEventListener('click', function () { set(!nav.classList.contains('is-open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { set(false); btn.focus(); }
  });
})();

// Progressive enhancement, and nothing else. Delete this block and every
// word is still on the page and every link still works — the stylesheet
// only hides a block when the `js` class is set, and the catch below
// strips it.
(function () {
  var root = document.documentElement;

  try {
    // Passing motion. Blocks settle in on the way in and let go on the way
    // out, every time. --rv is the direction: a block leaving past the top
    // carries on upward, one leaving past the bottom goes down, so the
    // movement always agrees with the scroll.
    var targets = document.querySelectorAll('[data-reveal]');
    if (!targets.length) return;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        e.target.style.setProperty('--rv',
          e.boundingClientRect.top < 0 ? '-20px' : '20px');
        e.target.classList.toggle('is-in', e.isIntersecting);
      });
    }, { rootMargin: '-7% 0px -7% 0px', threshold: 0 });

    Array.prototype.forEach.call(targets, function (t) { io.observe(t); });
  } catch (err) {
    // If anything above failed, drop the flag so the stylesheet stops
    // hiding blocks it may never get told to reveal.
    root.className = root.className.replace(/\bjs\b/, '');
  }
})();

// Testimonial carousel buttons. The row already scrolls and snaps on its
// own; this only shows the arrows, moves one card per press, and greys
// out an arrow at either end. The arrows stay visible even when every
// card fits; with a single card both are simply greyed out.
(function () {
  var track = document.querySelector('.quotes');
  var nav = document.querySelector('.voices__nav');
  if (!track || !nav) return;
  var btns = nav.querySelectorAll('.voices__btn');

  function step() {
    var card = track.querySelector('.quote');
    return card ? card.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0) : track.clientWidth;
  }
  function update() {
    var max = track.scrollWidth - track.clientWidth - 2;
    nav.hidden = false;
    btns[0].disabled = track.scrollLeft <= 2;
    btns[1].disabled = track.scrollLeft >= max;
  }
  Array.prototype.forEach.call(btns, function (b) {
    b.addEventListener('click', function () {
      track.scrollBy({ left: step() * Number(b.getAttribute('data-dir')) });
    });
  });
  track.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

// ----------------------------------------------------------------
// SIFTING THE GUIDES — the search box and the filter chips.
//
// THE CARDS ARE THE DATA. There is no second list to keep in sync: the
// chips, the counts and the empty message all read themselves off the
// <li class="guide"> blocks. Add a guide with a Vietnamese badge and a
// Tiếng Việt chip appears, labelled in its own script, with nothing else
// edited.
//
// Everything here is additive. The bar is `hidden` in the markup and is
// only unhidden once the cards have been read, so a throw anywhere in
// this block leaves a page with every guide on it and no dead controls.
// ----------------------------------------------------------------
(function () {
  var bar = document.getElementById('sift');
  var shelf = document.querySelector('.shelf');
  if (!bar || !shelf) return;

  var cards = Array.prototype.slice.call(shelf.querySelectorAll('.guide'));
  if (cards.length < 2) return;  // one guide needs no filter.

  var input = document.getElementById('sift-q');
  var clearBtn = bar.querySelector('.sift__clear');
  var countEl = bar.querySelector('.sift__count');
  var emptyEl = document.getElementById('sift-empty');

  // Topic slugs are written on the cards; these are the words for them.
  // A slug with no entry falls back to its own slug with the hyphens
  // taken out, so a new topic is never blank — just unpolished until
  // someone adds a line here.
  var TOPIC_WORDS = {
    'medications': 'Medications',
    'lab-results': 'Lab results',
    'insurance': 'Insurance',
    'chronic-conditions': 'Chronic conditions'
  };
  function topicWord(slug) {
    return TOPIC_WORDS[slug] || slug.replace(/-/g, ' ').replace(/^./, function (c) { return c.toUpperCase(); });
  }

  // --- read the cards ------------------------------------------------
  // normalise() strips accents, so "espanol" finds Español and "que dice"
  // finds "¿Qué dice…". People search in the alphabet their keyboard is
  // set to, which is often not the one the title is in.
  function normalise(s) {
    s = (s || '').toLowerCase().replace(/\s+/g, ' ').trim();
    if (s.normalize) s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    // NFD splits a letter into a base plus an accent, and the line above
    // throws the accent away — which is why "que dice" finds "¿Qué dice".
    // These two have no accent to split off: Turkish dotless ı and
    // Vietnamese đ are separate letters, so NFD leaves them whole and a
    // US keyboard can never type them. Folded by hand, "nasil" finds
    // "nasıl" and "dung" finds "đúng".
    return s.replace(/\u0131/g, 'i').replace(/\u0111/g, 'd');
  }

  var langOrder = [];      // codes, in the order they first appear
  var langWords = {};      // code -> the language in its own script
  var langDirs = {};       // code -> 'rtl', for the ones that need it

  var items = cards.map(function (card) {
    var topic = card.getAttribute('data-topic') || '';
    var langs = [];
    Array.prototype.forEach.call(card.querySelectorAll('.lang'), function (a) {
      var code = (a.getAttribute('data-lang') || '').toLowerCase();
      if (!code) return;
      langs.push(code);
      if (!langWords[code]) {
        langWords[code] = a.getAttribute('data-lang-name') || code.toUpperCase();
        // Read off the badge rather than kept in a list of RTL languages
        // here: the markup already has to say it, and one source beats
        // two that can disagree.
        var nameEl = a.querySelector('.lang__name');
        var dir = nameEl && nameEl.getAttribute('dir');
        if (dir) langDirs[code] = dir;
        langOrder.push(code);
      }
    });

    var title = (card.querySelector('h3') || {}).textContent || '';
    var blurb = (card.querySelector('.guide__blurb') || {}).textContent || '';
    var hay = normalise([
      title, blurb,
      card.getAttribute('data-keywords') || '',
      topicWord(topic),
      langs.map(function (c) { return langWords[c]; }).join(' '),
      card.hasAttribute('data-large-print') ? 'large print' : ''
    ].join(' '));

    return { el: card, topic: topic, langs: langs, hay: hay };
  });

  // "Large print available" is a tag, not a filter — there is no second
  // file, only a note on the card. It is written in from here so the
  // markup for a guide stays one attribute.
  items.forEach(function (it) {
    if (!it.el.hasAttribute('data-large-print')) return;
    var tag = document.createElement('p');
    tag.className = 'guide__tag';
    tag.textContent = 'Large print available';
    var langs = it.el.querySelector('.guide__langs');
    if (langs) langs.parentNode.insertBefore(tag, langs.nextSibling);
  });

  // --- build the chips -----------------------------------------------
  var state = { lang: {}, topic: {}, q: '' };

  function makeChips(kind, values, labelFor) {
    var host = bar.querySelector('[data-chips="' + kind + '"]');
    if (!host) return [];
    return values.map(function (value) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.setAttribute('aria-pressed', 'false');
      b.setAttribute('data-value', value);
      var label = document.createElement('span');
      label.textContent = labelFor(value);
      // Keep a translated name in its own language for a screen reader,
      // so "Español" is not read out in an English voice.
      if (kind === 'lang' && value !== 'en') {
        label.setAttribute('lang', value);
        if (langDirs[value]) label.setAttribute('dir', langDirs[value]);
      }
      var n = document.createElement('span');
      n.className = 'chip__n';
      b.appendChild(label);
      b.appendChild(n);
      b._n = n;
      b.addEventListener('click', function () {
        if (state[kind][value]) delete state[kind][value];
        else state[kind][value] = true;
        apply();
      });
      host.appendChild(b);
      return b;
    });
  }

  var topicOrder = [];
  items.forEach(function (it) {
    if (it.topic && topicOrder.indexOf(it.topic) < 0) topicOrder.push(it.topic);
  });

  var langChips = makeChips('lang', langOrder, function (c) { return langWords[c]; });
  var topicChips = makeChips('topic', topicOrder, topicWord);

  // --- filtering ------------------------------------------------------
  // Within one row the chips are OR — English or Spanish. Across the two
  // rows they are AND — Spanish AND medications. Nothing selected in a
  // row means that row is not filtering at all, which is what an
  // untouched filter should do.
  function on(bag) { return Object.keys(bag); }

  function matches(it, skip) {
    if (state.q && it.hay.indexOf(state.q) < 0) return false;
    if (skip !== 'lang') {
      var ls = on(state.lang);
      if (ls.length && !ls.some(function (c) { return it.langs.indexOf(c) >= 0; })) return false;
    }
    if (skip !== 'topic') {
      var ts = on(state.topic);
      if (ts.length && ts.indexOf(it.topic) < 0) return false;
    }
    return true;
  }

  function apply() {
    var shown = 0;
    items.forEach(function (it) {
      var hit = matches(it);
      it.el.hidden = !hit;
      if (hit) shown++;
    });

    // The number on each chip is how many guides you would get if you
    // pressed it now, given everything else that is set. A zero tells
    // you "Vietnamese" is empty before you spend a click on it.
    function tally(chips, kind, test) {
      chips.forEach(function (b) {
        var v = b.getAttribute('data-value');
        var n = items.filter(function (it) { return matches(it, kind) && test(it, v); }).length;
        b._n.textContent = n;
        b.setAttribute('aria-pressed', state[kind][v] ? 'true' : 'false');
        if (n) b.removeAttribute('data-empty'); else b.setAttribute('data-empty', '');
      });
    }
    tally(langChips, 'lang', function (it, v) { return it.langs.indexOf(v) >= 0; });
    tally(topicChips, 'topic', function (it, v) { return it.topic === v; });

    countEl.textContent = shown === 1 ? '1 guide' : shown + ' guides';
    clearBtn.hidden = !input.value;

    if (shown) {
      emptyEl.hidden = true;
      emptyEl.textContent = '';
    } else {
      // Name the language they asked for, in their own script. Someone
      // who filtered on فارسی and got nothing should see فارسی in the
      // sentence, not a generic shrug.
      var picked = on(state.lang);
      emptyEl.textContent = '';
      if (picked.length) {
        emptyEl.appendChild(document.createTextNode('No guides in '));
        picked.forEach(function (c, i) {
          if (i) emptyEl.appendChild(document.createTextNode(' or '));
          // Each name is its own span carrying its language and, for
          // Persian, its direction — otherwise فارسی dropped into an
          // English sentence drags the punctuation around with it.
          var span = document.createElement('span');
          span.textContent = langWords[c];
          if (c !== 'en') span.setAttribute('lang', c);
          if (langDirs[c]) span.setAttribute('dir', langDirs[c]);
          emptyEl.appendChild(span);
        });
        emptyEl.appendChild(document.createTextNode(
          ' yet. Try another language — or write to us and tell us which one you need.'));
      } else {
        emptyEl.textContent = 'No results. Try another language, or fewer words.';
      }
      emptyEl.hidden = false;
    }
  }

  input.addEventListener('input', function () {
    state.q = normalise(input.value.trim());
    apply();
  });
  // Escape clears, the way a search box is expected to.
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && input.value) { input.value = ''; state.q = ''; apply(); }
  });
  clearBtn.addEventListener('click', function () {
    input.value = ''; state.q = ''; apply(); input.focus();
  });

  apply();
  bar.hidden = false;   // last: the controls appear only once they work.
})();

// ----------------------------------------------------------------
// THE PARTNER PANELS — card opens a dialog.
//
// The panels are real blocks in the page and the card links are plain
// jump links to them. This moves the one you asked for into a <dialog>
// and puts it back when you close it, so there is exactly one copy of
// every panel and nothing to keep in sync.
//
// <dialog>.showModal() brings Escape, the backdrop, the focus trap and
// inert-ing the rest of the page with it. Clicking outside is the only
// piece it does not give you, which is the one thing added below.
//
// If showModal does not exist, every listener here is skipped and the
// links stay what they already are: jump links to visible panels.
// ----------------------------------------------------------------
(function () {
  // Any control carrying data-opens, not just the cards: the ribbon's
  // names are buttons with the same attribute, so they open the same
  // panel through the same path.
  var links = document.querySelectorAll('[data-opens]');
  if (!links.length) return;

  var modal = document.createElement('dialog');
  if (typeof modal.showModal !== 'function') return;
  modal.className = 'pmodal';
  document.body.appendChild(modal);

  var opener = null;    // the card to put focus back on

  // RESTORING IS STATELESS, and that is the whole trick. Each panel
  // carries its own marker on itself, and this puts back whatever is in
  // the dialog right now — however many that is, in any order.
  //
  // Tracking "the open panel" in a variable here cannot be made correct:
  // close() flips modal.open at once but fires its `close` event on a
  // later task, so an open that lands in between overwrites the variable
  // and the earlier panel is never put back. It does not come back on the
  // next close either — it is simply gone from the page. Sweeping the
  // dialog instead has no such window, and it is idempotent, so calling
  // it twice costs nothing.
  function restore() {
    Array.prototype.forEach.call(modal.querySelectorAll('.pdetail'), function (el) {
      var x = el.querySelector('.pdetail__x');
      if (x) x.hidden = true;

      var slot = el._home;
      el._home = null;
      // Prefer the exact slot it came from. If that marker is gone or has
      // itself ended up in the dialog, the shelf is the fallback: a panel
      // in the wrong order still reads, a panel stranded in a closed
      // dialog is off the page entirely.
      if (slot && slot.parentNode && !modal.contains(slot)) {
        slot.parentNode.insertBefore(el, slot);
        slot.parentNode.removeChild(slot);
      } else {
        var shelf = document.querySelector('.pdetails');
        if (shelf) shelf.appendChild(el);
        if (slot && slot.parentNode) slot.parentNode.removeChild(slot);
      }
    });
  }

  function close() {
    if (modal.open) modal.close();
    restore();
  }

  function open(id, from) {
    var el = document.getElementById(id);
    if (!el) return false;

    restore();          // anything left over goes home first
    if (modal.open) return false;

    // A comment node parked where the panel was, kept on the panel itself
    // so a second open cannot overwrite it.
    el._home = document.createComment('panel ' + id);
    el.parentNode.insertBefore(el._home, el);
    modal.appendChild(el);

    var x = el.querySelector('.pdetail__x');
    if (x) x.hidden = false;

    opener = from || null;
    modal.showModal();
    modal.scrollTop = 0;
    return true;
  }

  // Whichever way it closed — Escape, the button, the backdrop, or the
  // browser — everything in the dialog goes back where it came from.
  modal.addEventListener('close', function () {
    if (modal.open) return;   // reopened before this event arrived
    restore();
    if (opener && document.contains(opener)) opener.focus();
    opener = null;
  });

  // Clicking outside. As far as the event is concerned the dialog fills
  // the viewport, so "outside" means the click landed on the dialog
  // itself rather than on anything inside it.
  modal.addEventListener('click', function (e) {
    if (e.target === modal) close();
  });

  modal.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.pdetail__x')) close();
  });

  Array.prototype.forEach.call(links, function (a) {
    a.addEventListener('click', function (e) {
      // Let a modified click do the ordinary thing — open in a new tab,
      // copy the link — rather than swallowing it.
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      var id = a.getAttribute('data-opens');
      // Focus returns to the link that was used. The ribbon's buttons and
      // the map's dots are tabindex="-1" and hidden from screen readers, so
      // those hand focus to the matching map row or card instead.
      var twin = a.closest('.map') ? '.map__list a' : '.pcard';
      var back = a.getAttribute('tabindex') !== '-1'
        ? a : (document.querySelector(twin + '[data-opens="' + id + '"]') || a);
      if (open(id, back)) e.preventDefault();
    });
  });
})();

// ----------------------------------------------------------------
// THE RIBBON — auto-scroll, hover, hand-scroll, arrows.
//
// One mechanism for all of it: the loop nudges scrollLeft, and a
// trackpad swipe, a finger drag and the arrows all move the same
// property. So "carry on from where they left it" needs no bookkeeping —
// the loop simply reads scrollLeft the next frame.
//
// The track is the name list printed twice. Half of it is one full set,
// so stepping back by half when we pass it loops with no visible seam.
//
// Under prefers-reduced-motion the loop never starts: the row is still
// there, still scrollable by hand, just never moving on its own.
// ----------------------------------------------------------------
(function () {
  var view = document.querySelector('.ribbon__view');
  var track = document.querySelector('.ribbon__track');
  if (!view || !track) return;

  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var arrows = document.querySelectorAll('.ribbon__arrow');

  // The arrows are the one part that is useful even when nothing
  // auto-scrolls, so they are shown either way.
  Array.prototype.forEach.call(arrows, function (b) {
    b.hidden = false;
    b.addEventListener('click', function () {
      hold(RESUME_AFTER);
      view.scrollBy({
        left: (b.classList.contains('ribbon__arrow--next') ? 1 : -1) * view.clientWidth * .6,
        behavior: still.matches ? 'auto' : 'smooth'
      });
    });
  });

  var PX_PER_SEC = 38;      // slow enough to read a name as it goes past
  var paused = false;       // pointer is over the band
  var until = 0;            // held off until this timestamp, after a scroll
  var mine = 0;             // when the loop last wrote scrollLeft itself
  var last = 0;
  var frame = null;

  // How long a scroll of their own holds the loop off. Short enough that
  // it feels like the ribbon picking itself back up rather than a thing
  // you switched off.
  var RESUME_AFTER = 1000;
  function hold(ms) { until = Date.now() + ms; }

  // The width of ONE copy of the list. The track holds three identical
  // copies, so moving the scroll position by exactly one copy lands on
  // the same pixels and nothing appears to move.
  function span() {
    var set = track.querySelector('.ribbon__set');
    return set ? set.getBoundingClientRect().width : 0;
  }

  // INFINITE IN BOTH DIRECTIONS. A scroll container has ends, so the
  // trick is never to let anyone reach one: when the position drifts
  // past a copy's width it jumps back by exactly that width, and since
  // the copies are identical the jump cannot be seen.
  //
  // Both directions matter and only one used to work — scrolling right
  // wrapped, scrolling LEFT hit scrollLeft 0 and stopped dead, which is
  // the thing that felt broken.
  //
  // THREE COPIES, NOT TWO, and that is a real constraint rather than
  // belt and braces. Wrapping needs somewhere to wrap to, so the track
  // must stay wider than the window by at least one copy. With two
  // copies that means one copy has to be wider than the viewport, and on
  // a 2560px display this list is not. Three makes the margin two copies
  // wide, which nothing realistic beats.
  // The position is kept inside the MIDDLE copy — [w, 2w) — never near
  // an end. Wrapping only at the very edge is not enough: a swipe left
  // decelerates into scrollLeft 0, the browser clamps there, and the
  // momentum dies before any wrap can fire. Parked in the middle there
  // is a full copy of runway in each direction, so a flick never reaches
  // an edge to be stopped by.
  function wrap() {
    var w = span();
    if (!w) return;
    if (view.scrollLeft >= 2 * w)  { mine = Date.now(); view.scrollLeft -= w; }
    else if (view.scrollLeft < w)  { mine = Date.now(); view.scrollLeft += w; }
  }

  function tick(now) {
    frame = requestAnimationFrame(tick);
    var dt = last ? (now - last) / 1000 : 0;
    last = now;
    // A tab in the background can hand back a gap of many seconds; a
    // capped dt stops the ribbon lurching when you come back to it.
    if (dt > .1) dt = .1;
    if (paused || Date.now() < until) return;
    mine = Date.now();                  // this write is ours, not theirs
    view.scrollLeft += PX_PER_SEC * dt;
    wrap();
  }

  function start() {
    if (frame || still.matches) return;
    last = 0;
    frame = requestAnimationFrame(tick);
  }
  function stop() {
    if (!frame) return;
    cancelAnimationFrame(frame);
    frame = null;
  }

  // 1. Over it, it stops; off it, it goes again. Pointer events cover the
  //    mouse without firing for a touch, which is what we want: a finger
  //    on the ribbon is a scroll, handled below.
  view.addEventListener('pointerenter', function (e) {
    if (e.pointerType === 'mouse') paused = true;
  });
  view.addEventListener('pointerleave', function (e) {
    if (e.pointerType === 'mouse') paused = false;
  });

  // 2 & 3. A scroll the person made holds the loop off, then it carries
  //    on from wherever they stopped. The guard is the loop's own writes:
  //    those change scrollLeft too, and without it the ribbon would hold
  //    itself off forever.
  ['wheel', 'touchstart', 'pointerdown'].forEach(function (type) {
    view.addEventListener(type, function () { hold(RESUME_AFTER); }, { passive: true });
  });
  view.addEventListener('scroll', function () {
    // Wrap on every scroll, whoever caused it — this is what makes a
    // trackpad swipe or a finger drag endless rather than just the loop.
    wrap();
    var now = Date.now();
    if (now - mine < 120) return;     // our own nudge, not theirs
    hold(RESUME_AFTER);
  }, { passive: true });

  // 4. Reduced motion: never start, and react if the setting changes
  //    while the page is open.
  function sync() { still.matches ? stop() : start(); }
  if (still.addEventListener) still.addEventListener('change', sync);
  else if (still.addListener) still.addListener(sync);

  // Nothing to animate while the tab is in the background.
  document.addEventListener('visibilitychange', function () {
    document.hidden ? stop() : sync();
  });

  // Park it in the middle copy to begin with, so the first swipe in
  // either direction has a copy of runway. Done again once the logos
  // have loaded, because they change how wide a copy is and the first
  // measurement is taken before any of them have arrived.
  function centre() {
    var w = span();
    if (w) view.scrollLeft = w;
  }
  centre();
  if (document.readyState !== 'complete') window.addEventListener('load', centre);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(centre);

  sync();
})();

// ----------------------------------------------------------------
// THE PARTNER CARDS — the split bars and each panel's totals.
//
// Everything here is read off figures already printed in the cards, so
// nothing can state something the page does not. The bars are flex-grow
// set to the raw counts: the widths ARE the numbers, with no percentage
// to recompute when one of them changes.
//
// It is additive. A bar carries `hidden` in the markup and is unhidden
// only once drawn, so a throw here leaves the figures — which were
// always the content — rather than equal-width bars misstating a split.
// ----------------------------------------------------------------
(function () {
  var drops = document.querySelectorAll('.drops > li');

  Array.prototype.forEach.call(drops, function (row) {
    var bar = row.querySelector('.drop__bar');
    var parts = row.querySelectorAll('.tally__part');
    if (!bar || parts.length < 2) return;   // one language is not a split.

    Array.prototype.forEach.call(parts, function (part) {
      var v = parseInt(part.textContent.replace(/[^\d]/g, ''), 10);
      if (!v) return;
      var seg = document.createElement('span');
      // flex-grow takes the count itself. No rounding, no total to
      // divide by, and a segment can never be wider than its share.
      seg.style.flex = v + ' 0 0';
      bar.appendChild(seg);
    });

    if (bar.childNodes.length) bar.hidden = false;
  });

  // Each panel's headline is summed from its own dated distributions, so
  // the loud number in the amber box can never claim something those rows
  // do not. The written values are right as they stand; this keeps them
  // from drifting the next time a distribution is added.
  Array.prototype.forEach.call(document.querySelectorAll('.pdetail'), function (panel) {
    var rows = panel.querySelectorAll('.drops > li');
    if (!rows.length) return;
    var sum = 0, per = {}, order = [];
    Array.prototype.forEach.call(rows, function (row) {
      var h = row.querySelector('.tally__n');
      if (h) sum += parseInt(h.textContent.replace(/[^\d]/g, ''), 10) || 0;
      Array.prototype.forEach.call(row.querySelectorAll('.key'), function (k) {
        var code = (k.querySelector('.key__code') || {}).textContent;
        var val = parseInt(((k.querySelector('.tally__part') || {}).textContent || '')
                  .replace(/[^\d]/g, ''), 10) || 0;
        if (!code) return;
        code = code.trim();
        if (!(code in per)) { per[code] = 0; order.push(code); }
        per[code] += val;
      });
    });
    var t = panel.querySelector('[data-sum="total"]');
    var d = panel.querySelector('[data-sum="drops"]');
    if (t) t.textContent = sum.toLocaleString('en-US');
    if (d) d.textContent = rows.length;
    Array.prototype.forEach.call(panel.querySelectorAll('.impact__langs > li'), function (li) {
      var code = (li.querySelector('.key__code') || {}).textContent;
      var n = li.querySelector('.impact__ln');
      if (code && n && (code.trim() in per)) n.textContent = per[code.trim()];
    });
  });
})();
