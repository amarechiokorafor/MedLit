// MedLit: the two daily games on the home page, the Games page, and the
// guide pages (language buttons, recording, tap-any-part). Each block checks
// that its part of the page exists and does nothing if it does not.
//
// The words are written here in English and translated by lang.js, so a
// changed line also needs changing in translations/. A licensed health
// professional should check any new or changed word or line.
(function () {
  // word, how to say it, kind, meaning, example, other ways to say it, origin
  var WORDS = [
    ["Borborygmus", "bor-buh-RIG-mus", "noun", "A growling or rumbling sound in your belly.", "The borborygmus was so loud that the whole waiting room heard it.", "stomach growling, belly rumbling", "From a Greek word for “to rumble.”"],
    ["Syncope", "SING-kuh-pee", "noun", "Fainting.", "The nurse wrote “syncope” in the chart after he fainted during the blood draw.", "fainting, passing out", "From a Greek word for “cutting short.”"],
    ["Epistaxis", "ep-ih-STAK-sis", "noun", "A nosebleed.", "Dry winter air can lead to epistaxis.", "nosebleed", "From a Greek word for “to drip on.”"],
    ["Singultus", "sing-GUL-tus", "noun", "Hiccups.", "His singultus started halfway through lunch.", "hiccups", "From a Latin word for “sob” or “hiccup.”"],
    ["Pruritus", "proo-RY-tus", "noun", "Itching.", "The cream is for the pruritus on her arms.", "itching", "From a Latin word for “to itch.”"],
    ["Idiopathic", "id-ee-uh-PATH-ik", "adjective", "Doctors don’t know what caused it.", "Her doctor called the rash idiopathic because they couldn’t find its cause.", "no known cause", "From Greek words for “one’s own” and “suffering.”"],
    ["Bruxism", "BRUK-siz-um", "noun", "Grinding or clenching your teeth.", "The dentist noticed signs of bruxism and asked if his jaw hurt in the morning.", "teeth grinding", "From a Greek word for “to gnash the teeth.”"],
    ["Cerumen", "suh-ROO-mun", "noun", "Earwax.", "The doctor couldn’t see her eardrum because of the cerumen.", "earwax", "From the Latin word for “wax.”"],
    ["Paresthesia", "pair-us-THEE-zhuh", "noun", "A tingling, pins-and-needles feeling.", "He had paresthesia in his foot after sitting on it for an hour.", "pins and needles, tingling", "From Greek word parts for “abnormal” and “feeling.”"],
    ["Nosocomial", "nah-suh-KOH-mee-ul", "adjective", "Picked up while in the hospital, like an infection.", "Washing your hands helps prevent nosocomial infections.", "caught in the hospital", "From a Greek word for “hospital.”"],
    ["Sublingual", "sub-LING-gwul", "adjective", "Under your tongue.", "She let the sublingual tablet dissolve instead of swallowing it.", "under the tongue", "From Latin words for “under” and “tongue.”"],
    ["Diaphoresis", "dy-uh-fuh-REE-sis", "noun", "Heavy sweating.", "The nurse noted his fever and diaphoresis.", "heavy sweating", "From a Greek word for “to sweat out.”"],
    ["Horripilation", "hor-ip-uh-LAY-shun", "noun", "Goosebumps.", "The cold exam room gave her horripilation.", "goosebumps", "From Latin words for “to bristle” and “hair.”"],
    ["Dyspnea", "DISP-nee-uh", "noun", "Shortness of breath.", "She told her doctor about the dyspnea she gets on the stairs.", "shortness of breath", "From a Greek word for “short of breath.”"],
    ["Titrate", "TY-trayt", "verb", "To slowly raise or lower a medicine’s dose to find what works best for you.", "The doctor will titrate the medicine over the next few weeks.", "adjust the dose slowly", "From “titer,” a word for how strong a solution is."],
    ["Urticaria", "ur-tih-KAIR-ee-uh", "noun", "Hives.", "He broke out in urticaria after trying a new food.", "hives", "From the Latin word for “nettle,” a plant that stings."],
    ["Ecchymosis", "ek-ih-MOH-sis", "noun", "A bruise.", "The ecchymosis on his shin turned from purple to yellow.", "bruise", "From a Greek word for blood leaking out of a blood vessel."],
    ["Prodrome", "PROH-drohm", "noun", "Early signs that show up before an illness fully starts.", "Her migraine prodrome is a stiff neck and a lot of yawning.", "early warning signs", "From a Greek word for “running before.”"],
    ["Nocturia", "nok-TOOR-ee-uh", "noun", "Waking up at night to pee.", "His nocturia had him up three times last night.", "getting up at night to pee", "From word parts for “night” and “urine.”"],
    ["Xerostomia", "zeer-uh-STOH-mee-uh", "noun", "Dry mouth.", "The pharmacist said the new pills could cause xerostomia.", "dry mouth", "From Greek words for “dry” and “mouth.”"],
    ["Dysphagia", "dis-FAY-juh", "noun", "Trouble swallowing.", "Because of his dysphagia, he eats softer foods.", "trouble swallowing", "From Greek word parts for “difficult” and “eating.”"],
    ["Iatrogenic", "eye-at-ruh-JEN-ik", "adjective", "Describes an unintended problem caused by medical care, like a side effect.", "The doctor said the rash was iatrogenic, caused by the new medicine.", "caused by treatment", "From Greek word parts for “doctor” and “caused by.”"],
    ["Presbyopia", "prez-bee-OH-pee-uh", "noun", "Trouble seeing things up close as you get older.", "She bought reading glasses for her presbyopia.", "needing reading glasses", "From Greek words for “old man” and “eye.”"],
    ["Myalgia", "my-AL-juh", "noun", "Muscle pain.", "He had a fever and myalgia when he caught the flu.", "muscle aches", "From Greek words for “muscle” and “pain.”"],
    ["Emesis", "EM-uh-sis", "noun", "Throwing up.", "The nurse asked how many times the emesis had happened.", "throwing up, vomiting", "From a Greek word for “to vomit.”"],
    ["Erythema", "air-uh-THEE-muh", "noun", "Redness of the skin.", "There was some erythema around the bandage.", "redness", "From a Greek word for “red.”"],
    ["Polydipsia", "pol-ee-DIP-see-uh", "noun", "Being very thirsty much of the time.", "His polydipsia had him refilling his water bottle all day.", "extreme thirst", "From Greek words for “much” and “thirst.”"],
    ["Febrile", "FEB-ryle", "adjective", "Having a fever.", "The baby was febrile, so her parents called the doctor.", "feverish", "From the Latin word for “fever.”"],
    ["Sequela", "sih-KWEL-uh", "noun", "A health problem left behind by an earlier illness or injury.", "His weak grip is a sequela of the broken wrist.", "lasting effect", "From the same Latin word as “sequel.”"],
    ["Malaise", "muh-LAYZ", "noun", "A general feeling of being unwell.", "She noticed a few days of malaise before the cough started.", "feeling run-down", "From French words for “bad” and “comfort.”"],
    ["Sphygmomanometer", "sfig-moh-muh-NOM-ih-ter", "noun", "The device with a cuff that checks your blood pressure.", "The nurse wrapped the cuff of the sphygmomanometer around his arm.", "blood pressure cuff", "From a Greek word for “pulse” and “manometer,” a tool that measures pressure."]
  ];

  // what the doctor says, the answer, why, then the study number if there is one
  var NEWS = [
    ["“Your chest X-ray was unremarkable.”", "good", "In medicine, “unremarkable” means nothing unusual showed up.", 80, "got"],
    ["“Your heart murmur is innocent.”", "good", "A murmur is an extra sound in your heartbeat. “Innocent” means it’s harmless."],
    ["“The X-ray showed an impressive amount of swelling.”", "bad", "Here, “impressive” means the swelling was bad enough to stand out. It isn’t a compliment."],
    ["“You failed the first antibiotic.”", "bad", "The medicine didn’t work well enough. It doesn’t mean you did anything wrong."],
    ["“Your blood culture was negative.”", "good", "“Negative” means no germs grew in your blood sample.", 87, "got"],
    ["“There were bugs in your urine, and your symptoms point to a bladder infection.”", "bad", "“Bugs” means germs. Germs in your bladder can cause an infection."],
    ["“The X-ray was remarkable for a broken rib.”", "bad", "“Remarkable” means something unusual showed up. Here, it’s a broken rib."],
    ["“The growth is benign.”", "good", "“Benign” means it isn’t cancer."],
    ["“Your neuro exam is grossly intact.”", "good", "“Grossly” means “overall” here. Your brain and nerves seemed to be working normally.", 41, "got"],
    ["“The procedure was uneventful.”", "good", "“Uneventful” means the procedure went as expected, without any noticeable problems."],
    ["“Your creatinine is trending up.”", "bad", "Creatinine is waste that your kidneys remove. A rising number can mean they aren’t working as well."],
    ["“Your infection is progressing.”", "bad", "“Progressing” sounds good, but it means the infection is getting worse."],
    ["“Your infection is resolving.”", "good", "“Resolving” means it’s going away."],
    ["“Your blood culture came back positive.”", "bad", "“Positive” means germs grew in your blood sample. Your doctor will check whether you have an infection."],
    ["“Your measles IgG antibody test is positive.”", "good", "This usually means you’re protected against measles from a vaccine or past infection."],
    ["“You’re afebrile.”", "good", "“Afebrile” means you don’t have a fever."],
    ["“This medicine is contraindicated for you.”", "bad", "“Contraindicated” means you shouldn’t take it, because it could harm you."],
    ["“You had an adverse event.”", "bad", "An “adverse event” is an unwanted health problem during or after treatment. The treatment may or may not have caused it."],
    ["“There were no acute findings.”", "good", "The test didn’t show signs of a problem that started suddenly or recently."],
    ["“You’re in remission.”", "good", "The signs of the disease have gone down or gone away. It isn’t always the same as a cure."],
    ["“Your infection is resistant.”", "bad", "“Resistant” means the germs causing your infection can survive a medicine that would usually kill them or stop them from growing."],
    ["“I’m concerned about an occult infection.”", "bad", "“Occult” means hidden. Your doctor thinks there may be an infection that’s hard to find.", 2, "knew"],
    ["“Your rash has become more diffuse since yesterday.”", "bad", "“Diffuse” means spread over a large area. Your rash is covering more of your skin."],
    ["“The pulses in your feet are intact.”", "good", "Your doctor could feel the pulses in your feet, which is a good sign for blood flow."],
    ["“You tolerated the procedure well.”", "good", "Your body handled it without any big problems."],
    ["“Your condition has stabilized after getting worse.”", "good", "“Stabilized” means it stopped getting worse. It doesn’t always mean you’re cured."],
    ["“Your blood sugar is labile.”", "bad", "“Labile” means it goes up and down a lot."],
    ["“Your symptoms are refractory.”", "bad", "“Refractory” means they haven’t gotten better with treatment so far."],
    ["“Your recovery was uncomplicated.”", "good", "You healed without any extra problems."],
    ["“You’re volume depleted.”", "bad", "Your body has lost too much fluid."],
    ["“You’ll be discharged home today.”", "good", "“Discharged” means you can leave the hospital."]
  ];

  // key, what the paper shows, its name, what it means
  var LABEL = [
    ["ph", "Community Care Pharmacy, (281) 555‑0142", "Pharmacy phone", "Call if you have questions."],
    ["pn", "Jane Sample", "Patient name", "Make sure the medicine is for you."],
    ["rx", "Rx #: 4827193", "Rx number", "Use it when you call for a refill."],
    ["dn", "Lisinopril (Zestril)", "Drug name", "This is the medicine. A brand name in parentheses is the same medicine."],
    ["st", "10 mg tablets", "Strength", "How much medicine is in each tablet."],
    ["di", "Take 1 tablet by mouth once daily", "Directions", "How much to take, how to take it, and how often. Follow these exactly."],
    ["qt", "30 tablets", "Quantity", "How many are in the bottle."],
    ["rf", "Refills: 2", "Refills", "How many more times you can refill it."],
    ["pr", "Alex Smith, MD", "Prescriber", "The provider who ordered it."],
    ["fd", "Filled: 07/24/2026", "Fill date", "The day the pharmacy prepared it."],
    ["dd", "Discard after: 07/24/2027", "Discard date", "Don’t use this medicine after the discard date. If you still need it, ask your pharmacist for a refill before then."]
  ];
  var LAB = [
    ["pt", "Jane Doe, 03/14/1975, F", "Patient information", "Shows who the report is about, with the name, date of birth, and sex."],
    ["sm", "Specimen #12345, collected 09/16/2026", "Sample information", "Shows the specimen number and the day the sample was collected."],
    ["or", "Ordered by John Doe, MD", "Ordering provider", "The health care professional who asked for the test."],
    ["tn", "Hemoglobin", "Test name", "The lab test that was done."],
    ["rs", "12.8", "Result", "The value from the test."],
    ["un", "g/dL", "Units", "How the result is measured. The same test can be reported in different units."],
    ["rr", "11.5 to 15.5", "Reference range", "Where results usually fall for most healthy people. Ranges are different between labs. This is not a diagnosis."],
    ["fl", "none", "Flag", "Marks a result outside the reference range, often with H for high or L for low. A flag does not automatically mean something is wrong."],
    ["pv", "12.6 on 09/16/2024", "Previous result", "An earlier result to compare with, if there is one."],
    ["lb", "ABC Labs, (123) 456‑7891", "Laboratory information", "The lab that did the test and how to reach it."],
    ["rd", "Reported 09/18/2026, 19:20", "Report date and time", "When the report was made. It may be different from the day the sample was collected."]
  ];

  // The two "Find it" games: the question, and the part that answers it.
  var FIND = {
    label: [
      ['You need a refill. Which number do you give the pharmacy?', 'rx'],
      ['How often should Jane take it?', 'di'],
      ['How many more times can she get it?', 'rf'],
      ['When should she stop using this bottle?', 'dd']
    ],
    lab: [
      ['What day was the sample collected?', 'sm'],
      ['Where can you see the usual range for this lab?', 'rr'],
      ['Which part tells you how the result is measured?', 'un'],
      ['Which part shows an older result to compare?', 'pv']
    ]
  };
  // How the parts sit on the paper: one row per list, side by side.
  var PAPER = {
    label: { parts: LABEL, rows: [['ph'], ['pn'], ['rx'], ['dn', 'st'], ['di'], ['qt', 'rf'], ['pr'], ['fd'], ['dd']] },
    lab: {
      parts: LAB, rows: [['pt'], ['sm', 'or'], ['tn', 'rs', 'un'], ['rr', 'fl', 'pv'], ['lb', 'rd']],
      heads: { pt: 'Patient', sm: 'Sample', or: 'Provider', tn: 'Test', rs: 'Result', un: 'Units',
        rr: 'Reference range', fl: 'Flag', pv: 'Previous result', lb: 'Laboratory', rd: 'Report date' }
    }
  };
  var PDFS = {
    label: { en: 'what-does-my-prescription-label-say', es: 'que-dice-la-etiqueta-de-mi-medicamento',
      vi: 'nhan-thuoc-ke-toa-cua-toi-noi-gi', tr: 'recete-etiketim-ne-soyluyor', fa: 'barchasb-noskhe-man-che-miguyad' },
    lab: { en: 'how-do-i-read-a-lab-report', es: 'como-leo-un-informe-de-laboratorio',
      vi: 'lam-sao-de-doc-phieu-ket-qua-xet-nghiem', tr: 'laboratuvar-raporumu-nasil-okurum', fa: 'chegune-barge-azmayesh-khod-ra-bekhanam' }
  };

  var t = MedLit.t;
  function $(id) { return document.getElementById(id); }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }

  // h('p', 'some-class', 'text', element, …)
  function h(tag, cls) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c) el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return el;
  }
  // The drawing under the question in "Find it" and "Tap any part". It only
  // shows while there is room for it: see .paper__art in the stylesheet.
  var ART = {
    label: '<svg viewBox="0 0 200 170"><path d="M52 40h96v112a10 10 0 0 1-10 10H62a10 10 0 0 1-10-10z" fill="#f4a838"/><path d="M52 62h96v74H52z" fill="#fff"/><path d="M42 12h116a5 5 0 0 1 5 5v18a5 5 0 0 1-5 5H42a5 5 0 0 1-5-5V17a5 5 0 0 1 5-5z" fill="#0b3ea0"/><path d="M58 14v24M76 14v24M94 14v24M112 14v24M130 14v24M146 14v24" stroke="#fff" stroke-opacity=".35" stroke-width="3"/><path d="M64 78h52" stroke="#0b3ea0" stroke-width="7" stroke-linecap="round"/><path d="M64 95h72M64 108h60M64 121h40" stroke="#c9d4ec" stroke-width="6" stroke-linecap="round"/><g class="bob"><rect x="162" y="128" width="34" height="17" rx="8.5" fill="#0b3ea0"/><path d="M179 128h8.5a8.500 8.500 0 0 1 0 17H179z" fill="#ffe0a8"/></g><g class="bob b2"><circle cx="20" cy="140" r="12" fill="#c9d4ec"/><path d="M13 140h14" stroke="#0b3ea0" stroke-width="3" stroke-linecap="round"/></g></svg>',
    lab: '<svg viewBox="0 0 200 170"><g fill="#fff" stroke="#0b3ea0" stroke-width="4"><path d="M44 22h26v96a13 13 0 0 1-26 0zM87 22h26v96a13 13 0 0 1-26 0zM130 22h26v96a13 13 0 0 1-26 0z"/></g><path d="M46 70h22v47a11 11 0 0 1-22 0z" fill="#f4a838"/><path d="M89 50h22v67a11 11 0 0 1-22 0z" fill="#c9d4ec"/><path d="M132 84h22v33a11 11 0 0 1-22 0z" fill="#ffc870"/><path d="M38 14h38v12H38zM81 14h38v12H81zM124 14h38v12h-38z" fill="#0b3ea0"/><path d="M22 92h156M22 154h156M30 92v62M170 92v62" stroke="#062563" stroke-width="7" stroke-linecap="round" fill="none"/></svg>'
  };
  function button(cls, text, fn) {
    var b = h('button', cls, text);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }
  // Words that stay in English whatever the page is in.
  function english(text, tag) {
    var s = h(tag || 'span', 'en', text);
    s.lang = 'en'; s.dir = 'ltr'; s.setAttribute('translate', 'no');
    return s;
  }
  // t() with an element where {x} goes.
  function sentence(line, x) {
    var bits = t(line).split('{x}');
    return h('span', '', bits[0], x, bits[1]);
  }
  function fill(box) {
    box.textContent = '';
    for (var i = 1; i < arguments.length; i++) if (arguments[i]) box.appendChild(arguments[i]);
  }
  // After an answer the pressed button is gone, so the result takes over
  // the keyboard focus and a screen reader reads it out.
  function land(box) {
    var r = box.querySelector('[data-land]');
    if (r) { r.tabIndex = -1; r.focus({ preventScroll: true }); }
  }
  function mark(el) { el.setAttribute('data-land', ''); return el; }
  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), x = a[i];
      a[i] = a[j]; a[j] = x;
    }
    return a;
  }
  // A check or a cross that draws itself.
  function tick(ok) {
    var s = h('span', 'tick ' + (ok ? 'is-ok' : 'is-no'));
    s.innerHTML = '<svg viewBox="0 0 28 28" aria-hidden="true" focusable="false"><circle cx="14" cy="14" r="12.5"/><path pathLength="1" d="' +
      (ok ? 'M8.200 14.600l4 4 7.800-8.600' : 'M9.500 9.500l9 9M18.500 9.500l-9 9') + '"/></svg>';
    return s;
  }
  // One dash per question: green for right, red for wrong. The words
  // beside it say the same thing, so screen readers skip it.
  function pips(total, got, at) {
    var row = h('div', 'pips');
    row.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < total; i++) {
      row.appendChild(h('span', got[i] === true ? 'is-ok' : got[i] === false ? 'is-no' : i === at ? 'is-now' : ''));
    }
    return row;
  }
  // THE RESULTS. A ring with one piece per question, in the order they were
  // answered, and the score counting up in the middle.
  function results(got, title, note) {
    var n = got.length, s = got.filter(Boolean).length, around = 2 * Math.PI * 50, one = around / n;
    var ring = h('div', 'ring'), svg = '<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">';
    got.forEach(function (ok, i) {
      svg += '<circle class="' + (ok ? 'is-ok' : 'is-no') + '" style="--i:' + i + '" cx="60" cy="60" r="50" stroke-dasharray="' +
        (one - 5) + ' ' + around + '" transform="rotate(' + (-90 + 360 / n * i) + ' 60 60)"/>';
    });
    ring.innerHTML = svg + '<text x="60" y="71" direction="ltr"></text></svg>';
    var text = ring.querySelector('text'), t0 = null, ms = 300 + n * 90;
    function put(x) { text.textContent = MedLit.number(x) + '/' + MedLit.number(n); }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) put(s);
    else {
      put(0);
      requestAnimationFrame(function step(now) {
        if (t0 === null) t0 = now;
        var p = Math.min((now - t0) / ms, 1);
        put(Math.round(s * p));
        if (p < 1) requestAnimationFrame(step);
      });
    }
    // A little paper in the air for a good round.
    if (s / n >= .8) for (var i = 0; i < 16; i++) {
      var bit = h('i', 'bit');
      bit.setAttribute('aria-hidden', 'true');
      bit.style.cssText = '--a:' + (i * 22.5 + Math.random() * 14) + 'deg;--d:' + (5.6 + Math.random() * 1.6) + 'rem;--t:' + Math.round(ms + Math.random() * 160) + 'ms';
      ring.appendChild(bit);
    }
    return h('div', 'result', ring, h('div', 'result__say', mark(h('h3', '', title)), note && h('p', '', note)));
  }
  var redraw = [];
  MedLit.onChange(function () { redraw.forEach(function (fn) { fn(); }); });
  function live(fn) { redraw.push(fn); fn(); }

  // Only one thing plays at a time.
  var sounds = [];
  function sound() {
    var a = new Audio();
    a.preload = 'none';
    a.addEventListener('play', function () { sounds.forEach(function (s) { if (s !== a) s.pause(); }); });
    sounds.push(a);
    return a;
  }

  function today() {
    var d = new Date();
    function two(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate());
  }
  function dayIndex(day) { return Number(day.slice(8)) - 1; }

  // ------------------------------------------------- good news or bad news?
  function newsLine(n) {
    return h('div', '',
      h('blockquote', 'game__line', t(NEWS[n][0])),
      MedLit.lang() !== 'en' && h('p', 'game__en', t('In English') + ': ', english(NEWS[n][0])));
  }
  function newsAsk(n, onPick) {
    return h('div', 'is-ask', newsLine(n), h('div', 'game__row',
      button('action action--amber', t('Good news'), function () { onPick('good'); }),
      button('action action--amber', t('Bad news'), function () { onPick('bad'); })));
  }
  function newsAnswer(n, pick) {
    var x = NEWS[n], good = x[1] === 'good';
    return h('div', 'is-ans', newsLine(n),
      mark(h('h3', 'verdict' + (pick === x[1] ? '' : ' is-no'), tick(pick === x[1]), h('span', '', t(pick === x[1]
        ? (good ? 'Right. It’s good news.' : 'Right. It’s bad news.')
        : (good ? 'Not quite. It’s good news.' : 'Not quite. It’s bad news.'))))),
      h('p', '', t(x[2])),
      x[3] && h('p', 'game__small', t(x[4] === 'knew'
        ? '{n}% of people in the study knew what this meant.'
        : '{n}% of people in the study got this right.', { n: x[3] })));
  }

  // ------------------------------------------------------------- home page
  (function () {
    var box = $('today');
    if (!box) return;
    var day = today();

    // Heard That Word? The meaning waits for a press.
    var word = $('word'), hear = word.querySelector('.word__hear'), show = word.querySelector('.word__show');
    var fold = $('word-means'), out = fold.querySelector('.word__in'), oops = word.querySelector('.word__oops');
    var voice = sound();
    function set(open) {
      fold.classList.toggle('is-open', open);
      show.setAttribute('aria-expanded', open);
      show.textContent = t(open ? 'Hide the meaning' : 'What does it mean?');
    }
    function drawWord() {
      var w = WORDS[dayIndex(day)];
      word.querySelector('.word__word').textContent = w[0];
      word.querySelector('.word__how').textContent = w[1];
      fill(out,
        h('div', '',
          h('p', 'word__say', h('i', '', t(w[2]))),
          h('p', 'word__mean', t(w[3])),
          h('p', 'word__eg', t(w[4]))),
        h('dl', 'word__more',
          h('dt', '', t('You can also say')), h('dd', '', t(w[5])),
          h('dt', '', t('Where it comes from')), h('dd', '', t(w[6]))));
      oops.textContent = '';
      set(fold.classList.contains('is-open'));
    }
    function loadWord() {
      voice.pause();
      voice.src = 'assets/audio/words/' + WORDS[dayIndex(day)][0].toLowerCase() + '.mp3';
    }
    show.addEventListener('click', function () { set(!fold.classList.contains('is-open')); });
    hear.addEventListener('click', function () {
      voice.currentTime = 0;
      voice.play().catch(function (e) {
        if (e.name !== 'AbortError') oops.textContent = t('The sound could not play here.');
      });
    });
    voice.addEventListener('play', function () { hear.classList.add('is-on'); });
    ['pause', 'ended'].forEach(function (e) { voice.addEventListener(e, function () { hear.classList.remove('is-on'); }); });

    // Good news or bad news? One try a day, kept in this browser.
    var KEY = 'medlit-news', memory = null;
    function mine() {
      var m = memory;
      try { m = JSON.parse(localStorage.getItem(KEY)) || memory; } catch (e) { /* this visit only */ }
      return m && m.day === day ? m : null;
    }
    function keep(m) {
      memory = m;
      try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) { /* this visit only */ }
    }

    // THE WHEEL counts real players. The numbers come from /api/plays,
    // which worker/index.js answers on Cloudflare.
    // If they cannot be reached, the wheel stays away: never a made-up number.
    var wheel = $('news-wheel'), game = $('news-game'), counts = null, sending = false, drawn = '';
    function ask(send) {
      var to = '/api/plays?day=' + day, asked = day;
      return fetch(to, send ? { method: 'POST', body: send } : { cache: 'no-store' })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (c) {
          if (asked !== day || typeof c.right !== 'number' || typeof c.wrong !== 'number') return;
          counts = c;
          drawWheel();
        });
    }
    // Send this person's answer once. If it fails it is tried again later.
    function report() {
      var m = mine();
      if (!m || m.sent || sending) return ask().catch(function () {});
      sending = true;
      return ask((m.pick === NEWS[dayIndex(day)][1] ? 'right ' : 'wrong ') + m.id).then(function () {
        m.sent = true; keep(m);
      }).catch(function () {}).then(function () { sending = false; });
    }
    function drawWheel() {
      wheel.hidden = !counts;
      wheel.parentNode.classList.toggle('has-wheel', !!counts);
      if (!counts) return;
      var m = mine(), n = counts.right + counts.wrong;
      var shown = !!m && n > 0, p = shown ? Math.round(counts.right / n * 100) : 0;
      var state = [MedLit.lang(), day, shown, counts.right, counts.wrong].join();
      if (state === drawn) return;
      drawn = state;
      var around = 2 * Math.PI * 52;
      var pct = t('{n}% of people in the study got this right.', { n: p }).match(/[\d\u06f0-\u06f9]+\s*[%٪]/);
      pct = pct ? pct[0] : MedLit.number(p) + '%';
      var other = MedLit.number(100 - p) + pct.replace(/^[\d\u06f0-\u06f9]+/, '');
      var old = wheel.querySelector('.wheel__got');
      var from = old ? old.style.strokeDashoffset : around;
      wheel.innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">' +
        '<circle class="wheel__all" cx="60" cy="60" r="52"/>' + (shown
          ? '<circle class="wheel__got" cx="60" cy="60" r="52" transform="rotate(-90 60 60)" stroke-dasharray="' + around + '"/>' +
            '<text x="60" y="64" font-size="27" direction="ltr"></text><text x="60" y="80" font-size="9.5"></text>'
          : '<text x="60" y="72" font-size="34">?</text>') + '</svg>';
      if (!shown) {
        wheel.appendChild(h('p', '', t('Answer to see how other people did.') + ' ' + t('You get one try a day.')));
        return;
      }
      var texts = wheel.querySelectorAll('text'), arc = wheel.querySelector('.wheel__got');
      texts[0].textContent = pct;
      texts[1].textContent = t('got it right');
      arc.style.strokeDashoffset = from;
      if (!p) arc.style.visibility = 'hidden';
      arc.getBoundingClientRect();          // so the change below is animated
      arc.style.strokeDashoffset = around * (1 - p / 100);
      wheel.appendChild(h('ul', 'wheel__key',
        h('li', '', t('Right') + ': ' + MedLit.number(counts.right) + ' (' + pct + ')'),
        h('li', '', t('Wrong') + ': ' + MedLit.number(counts.wrong) + ' (' + other + ')')));
      wheel.appendChild(h('p', '', n === 1 ? t('1 person played today') : t('{n} people played today', { n: n })));
    }
    function drawNews() {
      var n = dayIndex(day), m = mine();
      if (m) {
        var a = newsAnswer(n, m.pick);
        a.appendChild(h('p', 'game__small', t('Come back tomorrow for a new one.')));
        fill(game, a);
      } else {
        fill(game, newsAsk(n, function (pick) {
          // Another tab may have answered already.
          // The id is random, says nothing about the person, and only stops a
          // retry from being counted twice.
          if (!mine()) keep({ day: day, pick: pick, id: Math.random().toString(36).slice(2, 12) });
          MedLit.resize(game, drawNews);
          land(game);
          report();
        }));
      }
      drawWheel();
    }

    live(function () { drawWord(); drawNews(); });
    loadWord();
    box.hidden = false;

    // New players show up while the wheel is on screen, and a page left
    // open past midnight moves on to the new day.
    var near = false;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        var was = near;
        near = es[es.length - 1].isIntersecting;
        if (near && !was) report();
      }, { rootMargin: '300px' }).observe($('news'));
    } else report();
    function check() {
      if (document.hidden) return;
      if (today() !== day) {
        day = today(); counts = null; drawn = '';
        set(false); loadWord(); drawWord(); drawNews();
        report();
      } else if (near && counts) report();
    }
    setInterval(check, 20000);
    document.addEventListener('visibilitychange', check);
  })();

  // ------------------------------------------------- rounds of ten, Games page
  function round(box, action, draw, answered, isRight, again, options) {
    if (!box) return;
    var all = WORDS.map(function (w, i) { return i; });
    var list, at, got, pick, extra, done;
    // The score so far, beside the question on a wide screen. The dashes
    // above the question say the same thing on a phone.
    var two = h('div', 'play__two'), side = h('div', 'sofar'), ring = h('div', 'ring'), note = h('p', '');
    var one = 2 * Math.PI * 50 / 10, svg = '<svg viewBox="0 0 120 120" focusable="false">';
    for (var i = 0; i < 10; i++) {
      svg += '<circle cx="60" cy="60" r="50" stroke-dasharray="' + (one - 5) + ' ' + one * 10 + '" transform="rotate(' + (-90 + 36 * i) + ' 60 60)"/>';
    }
    ring.innerHTML = svg + '<text x="60" y="71"></text></svg>';
    side.setAttribute('aria-hidden', 'true');
    side.appendChild(ring); side.appendChild(note);
    box.parentNode.insertBefore(two, box);
    two.appendChild(box); two.appendChild(side);
    function sofar() {
      each(ring.querySelectorAll('circle'), function (c, i) {
        c.setAttribute('class', got[i] === true ? 'is-ok' : got[i] === false ? 'is-no' : '');
      });
      var s = MedLit.number(got.filter(Boolean).length), n = ring.querySelector('text');
      if (n.textContent !== s) { n.textContent = s; if (got.length) MedLit.move(n, [{ opacity: 0 }, { opacity: 1 }], 400); }
      note.textContent = t('Right so far');
      two.classList.toggle('is-end', done);
      two.classList.toggle('is-perfect', done && got.every(Boolean));
    }
    function next(first) {
      if (first) { list = shuffle(all).slice(0, 10); at = 0; got = []; } else at++;
      pick = null; done = false;
      extra = options && options(list[at]);
      show();
    }
    function show() {
      var last = at === 9, n = list[at];
      sofar();
      if (done) { finish(); return; }
      var top = h('div', 'game__top', h('p', 'game__count', t('{a} of {b}', { a: at + 1, b: 10 })), pips(10, got, at));
      if (pick === null) {
        fill(box, top, draw(n, function (p) {
          pick = p;
          got[at] = isRight(n, p);
          MedLit.resize(box, show); land(box);
        }, extra));
        return;
      }
      fill(box, top, answered(n, pick),
        h('div', 'game__row', button(action, t(last ? 'See your results' : 'Next one'), function () {
          if (last) { done = true; MedLit.resize(box, show); land(box); return; }
          go(false);
        })));
    }
    function go(first) {
      MedLit.resize(box, function () { next(first); });
      mark(box.querySelector('blockquote')); land(box);
    }
    function finish() {
      var s = got.filter(Boolean).length, missed = list.filter(function (n, i) { return !got[i]; });
      var look = missed.length && h('div', 'missed', h('h4', '', t('Look at these again')));
      missed.forEach(function (n) {
        var x = again(n);
        look.appendChild(h('details', '', h('summary', '', x[0]), h('p', '', x[1], x[2])));
      });
      fill(box,
        results(got, t('You got {s} of 10.', { s: s }), t(s === 10 ? 'You got every one.' : s >= 7 ? 'Nice work.'
          : 'These are hard. Play again and see how many you remember.')),
        look, h('div', 'game__row', button(action, t('Play again'), function () { go(true); })));
      // Scroll back if the last answer left the top of the results off screen.
      if (box.getBoundingClientRect().top < 0) box.scrollIntoView({ block: 'center' });
    }
    next(true);
    redraw.push(show);
  }
  round($('round-news'), 'action action--amber', newsAsk, newsAnswer,
    function (n, p) { return p === NEWS[n][1]; },
    function (n) { return [t(NEWS[n][0]), t(NEWS[n][1] === 'good' ? 'Good news' : 'Bad news') + '. ', t(NEWS[n][2])]; });
  round($('round-words'), 'action action--solid',
    function (n, onPick, choices) {
      return h('div', 'is-ask', h('blockquote', 'game__line', t(WORDS[n][3])),
        h.apply(null, ['div', 'game__row'].concat(choices.map(function (c) {
          var b = button('action action--plain', WORDS[c][0], function () { onPick(c); });
          b.lang = 'en'; b.dir = 'ltr'; b.setAttribute('translate', 'no');
          return b;
        }))));
    },
    function (n, p) {
      var w = WORDS[n];
      return h('div', 'is-ans', h('blockquote', 'game__line', t(w[3])),
        mark(h('h3', 'verdict' + (p === n ? '' : ' is-no'), tick(p === n), sentence(p === n ? 'Right. It’s “{x}.”' : 'Not quite. It’s “{x}.”', english(w[0].toLowerCase())))),
        h('p', '', sentence('You say it {x}.', english(w[1])), ' ', t(w[4])));
    },
    function (n, p) { return p === n; },
    function (n) { return [t(WORDS[n][3]), english(WORDS[n][0], 'strong'), english(' (' + WORDS[n][1] + ')')]; },
    // Two wrong words, of the same kind when there are enough of them.
    function (n) {
      var rest = shuffle(WORDS.map(function (w, i) { return i; }).filter(function (i) { return i !== n; }));
      rest.sort(function (a, b) { return (WORDS[b][2] === WORDS[n][2]) - (WORDS[a][2] === WORDS[n][2]); });
      return shuffle([n, rest[0], rest[1]]);
    });

  // -------------------------------------------- tap any part, and "Find it"
  each(document.querySelectorAll('[data-paper]'), function (box) {
    var kind = box.getAttribute('data-paper'), asks = box.hasAttribute('data-find') && FIND[kind];
    var paper = PAPER[kind], at = 0, sel = null, got = [], seen = {}, end = false;
    var sheet = h('div', 'paper'), info = h('div', 'paper__info');
    var say = h('div', 'paper__say'), row = h('div', 'game__row');
    say.setAttribute('aria-live', 'polite');
    var track = h('div', 'game__top');
    info.appendChild(track);
    info.appendChild(say);
    function part(k) { return paper.parts.filter(function (p) { return p[0] === k; })[0]; }
    function tell(head, body, ok) {
      fill(say, ok === undefined ? h('h3', '', head)
        : h('h3', 'verdict' + (ok ? '' : ' is-no'), tick(ok), h('span', '', head)), h('p', '', body));
    }

    var btns = {};
    paper.rows.forEach(function (r) {
      var line = h('div', 'paper__row');
      r.forEach(function (k) {
        btns[k] = button('paper__part', '', function () {
          if (asks && (end || sel === asks[at][1])) return;      // already found
          if (asks && got[at] === undefined) got[at] = k === asks[at][1];   // the first tap counts
          sel = k; seen[k] = true;
          MedLit.resize(info, draw);
        });
        line.appendChild(btns[k]);
      });
      sheet.appendChild(line);
    });
    var next = null;
    if (asks) {
      next = button('action action--solid', '', function () {
        if (at === asks.length - 1 && !end) {
          end = true; sel = null;
          MedLit.resize(info, draw);
          return;               // the button stays under the finger and says Play again
        }
        if (end) { at = 0; got = []; end = false; } else at++;
        sel = null;
        MedLit.resize(info, draw);
        btns[paper.rows[0][0]].focus({ preventScroll: true });
      });
      row.appendChild(next);
    } else {
      var go = h('a', 'action action--solid');
      go.href = 'games.html#find-' + kind;
      live(function () { go.textContent = t('Test yourself on the Games page'); });
      row.appendChild(go);
    }
    info.appendChild(row);
    var art = h('div', 'paper__art');
    art.setAttribute('aria-hidden', 'true');
    art.innerHTML = ART[kind];
    info.appendChild(art);

    function draw() {
      Object.keys(btns).forEach(function (k) {
        var on = end ? asks.some(function (q) { return q[1] === k; }) : sel === k;
        fill(btns[k], paper.heads && h('small', '', t(paper.heads[k])), h('bdi', '', t(part(k)[1])));
        btns[k].className = 'paper__part' + (!on ? '' : !asks ? ' is-on' : end || k === asks[at][1] ? ' is-right' : ' is-wrong');
        if (!asks) btns[k].setAttribute('aria-pressed', on);
      });
      var p = sel && part(sel);
      if (!asks) {
        var all = paper.parts.length, n = Object.keys(seen).length, bar = pips(all, []);
        for (var i = 0; i < n; i++) bar.children[i].className = 'is-seen';
        fill(track, h('p', 'game__count', t('{a} of {b}', { a: n, b: all })), bar);
        if (p) tell(t(p[2]), t(p[3]));
        else tell(t('Start anywhere'), t('Tap a part to see what it means.'));
        return;
      }
      fill(track, !end && pips(asks.length, got, at));
      var last = at === asks.length - 1, won = sel === asks[at][1];
      next.hidden = !won && !end;
      next.textContent = t(end ? 'Play again' : last ? 'See your results' : 'Next');
      if (end) {
        fill(say, results(got, t('You found all four'),
          t('You found {s} of {b} on your first tap.', { s: got.filter(Boolean).length, b: asks.length })));
        return;
      }
      if (!p) tell(t('Question {a} of {b}', { a: at + 1, b: asks.length }), t(asks[at][0]) + ' ' + t('Tap it.'));
      else if (won) tell(t(last ? 'You found all four' : 'That’s it'), t(p[2]) + '. ' + t(p[3]), true);
      else tell(t('Not that one'), t('You tapped “{x}.”', { x: t(p[2]) }) + ' ' + t(asks[at][0]) + ' ' + t('Tap it.'), false);
    }
    fill(box, sheet, info);
    live(draw);
  });

  // ------------------------------------------------------------ guide pages
  (function () {
    var page = document.querySelector('[data-guide]');
    if (!page) return;
    var kind = page.getAttribute('data-guide');
    var pic = page.querySelector('.gpage__pic'), read = page.querySelector('.gpage__read');
    var said = page.querySelector('.gpage__said'), listen = $('listen');
    var lang = 'en', shots = {}, slow = false;

    // Every language's picture is fetched ahead of time, so a switch is instant.
    function shot(code) {
      if (!shots[code]) { shots[code] = new Image(); shots[code].src = 'assets/guides/' + kind + '-' + code + '.webp'; }
      return shots[code];
    }
    window.addEventListener('load', function () { MedLit.langs.forEach(function (l) { shot(l.code); }); });

    // One button per language. Picking one here changes the guide, not the site.
    var group = page.querySelector('.gpage__langs');
    var btns = MedLit.langs.map(function (l) {
      var b = button('chip', l.name, function () { pick(l.code); });
      b.lang = l.code;
      if (l.rtl) b.dir = 'rtl';
      group.appendChild(b);
      return b;
    });

    // THE RECORDING
    var a = sound(), box = listen.querySelector('.player');
    var play = button('player__play', '', function () {
      if (!a.paused) { a.pause(); return; }
      a.play().catch(function (e) { if (e.name !== 'AbortError') time.textContent = t('The sound could not play here.'); });
    });
    var name = h('h3', ''), slide = h('input', ''), time = h('span', 'player__time');
    slide.type = 'range'; slide.min = 0; slide.max = 1000; slide.value = 0;
    var speed = button('action action--plain player__speed', '', function () {
      slow = !slow;
      a.defaultPlaybackRate = a.playbackRate = slow ? .8 : 1;
      drawPlayer();
    });
    fill(box, play, h('div', 'player__mid', name, slide, time), speed);
    function clock(s) {
      s = isFinite(s) ? Math.floor(s) : 0;
      return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + s % 60;
    }
    function tick() {
      slide.value = a.duration ? a.currentTime / a.duration * 1000 : 0;
      time.textContent = clock(a.currentTime) + (a.duration ? ' / ' + clock(a.duration) : '');
      slide.setAttribute('aria-valuetext', time.textContent);
    }
    function drawPlayer() {
      var title = page.querySelector('h1').textContent;
      play.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="' +
        (a.paused ? 'M8 5v14l11-7z' : 'M6 5h4v14H6zM14 5h4v14h-4z') + '"/></svg>';
      play.classList.toggle('is-on', !a.paused);
      play.setAttribute('aria-label', t(a.paused ? 'Play' : 'Pause') + ': ' + title);
      slide.setAttribute('aria-label', title);
      name.textContent = title;
      speed.textContent = t(slow ? 'Normal speed' : 'Slower');
    }
    ['play', 'pause', 'ended'].forEach(function (e) { a.addEventListener(e, drawPlayer); });
    ['timeupdate', 'loadedmetadata'].forEach(function (e) { a.addEventListener(e, tick); });
    slide.addEventListener('input', function () { if (a.duration) a.currentTime = slide.value / 1000 * a.duration; });

    function pick(code) {
      lang = code;
      btns.forEach(function (b) { b.setAttribute('aria-pressed', b.lang === code); });
      read.href = 'assets/guides/' + PDFS[kind][code] + '.pdf';
      read.setAttribute('data-goatcounter-click', 'guide-open-' + (kind === 'lab' ? 'lab-' : '') + code);
      var s = shot(code);
      function swap() {
        if (lang !== code || pic.src === s.src) return;
        pic.src = s.src;
        MedLit.move(pic, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], 450);
      }
      if (s.complete) swap(); else s.addEventListener('load', swap, { once: true });
      said.textContent = '';
      // The PDFs are out already. A recording waits until its language has
      // been checked and turned on in lang.js.
      a.pause();
      listen.hidden = !MedLit.isOpen(code);
      a.src = 'assets/audio/guides/' + (kind === 'lab' ? 'lab-report' : 'prescription-label') +
        (code === 'en' ? '' : '-' + code) + '.mp3';
      a.playbackRate = slow ? .8 : 1;
      drawPlayer(); tick();
    }
    page.querySelector('.gpage__copy').addEventListener('click', function () {
      function failed() { said.textContent = read.href; }      // still there to copy by hand
      if (!navigator.clipboard) return failed();
      navigator.clipboard.writeText(read.href).then(function () { said.textContent = t('Link copied'); MedLit.move(said, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }]); }, failed);
    });
    live(function () { pick(MedLit.lang()); });
  })();
})();
