# MedLit — website

Static site for MedLit, eleven pages. Plain HTML + CSS, no frameworks and no build
step, so it deploys as-is.

```
index.html                       home: headline, counts, what we do, events, quotes, press
about.html                       our why, and how guides are checked
guides.html                      the guides, with search and filters
partners.html                    partner cards and every dated delivery
workshops.html                   workshops, and hosting one
contact.html                     email, and volunteering
chapter.html                     Start a chapter
games.html                       four games, played as often as you like
prescription-label.html          one guide: PDF, recording, tap any part, article
lab-report.html                  one guide: the same
feedback.html                    quiz and feedback boxes, for the QR code (not in the menu)
site.js                          the script, shared by every page
games.js                         the words, the lines, the games and the guide pages
lang.js                          the language menu, and which languages are on
lang/                            the translations the site reads (made, not edited)
translations/                    the sheet they are made from, and build.py
styles.css                       the whole stylesheet
assets/medlit-logo.png           stacked lockup — header and footer
assets/medlit-logo-vertical.png  full lockup with tagline — source for the icons
assets/favicon.png               browser tab icon
assets/apple-touch-icon.png      iOS home-screen icon
assets/fonts/                    self-hosted woff2 (2 files, ~65 KB total)
assets/guides/                   guide PDFs, and a picture of each in every language
assets/audio/                    recordings: one per word, one per guide and language
assets/chapter/                  the starter kit and the templates
assets/flags/                    the flags in the language menu
assets/events/                   calendar files for events
tools/repair-logo-interior.py    one-off: restores the white inside the mark
```

Both lockups are cut from the official logo PDF at print resolution with
transparent backgrounds. The favicon is the vertical lockup squared off — it
keeps the wordmark, which a bottle-only icon would lose. In the footer the
wordmark sits on a white chip, because navy-on-navy would disappear.

**The white inside the mark is artwork, not background.** Cutting the logo out
of the PDF deleted its white background, which was right outside the bottle and
wrong inside it. Two whites are drawn artwork and went transparent with
everything else:

1. **The label** — the white band across the bottle carrying the wordmark and
   the tagline. Losing it splits the bottle into two disconnected amber pieces
   with the wordmark floating in a void.
2. **The lid stripe** — the thin line between the lid and the bottle's
   shoulder. Losing it puts a black gash across the neck.

On a white page neither is visible. On a dark browser tab, an iOS home screen or
a dark-mode preview, both are. `tools/repair-logo-interior.py` fixes it, and
records the three approaches that don't work, because each one looks right until
you check:

- **`binary_fill_holes`** only recovers *fully enclosed* regions. The lid stripe
  runs past the lid's overhang to the canvas edge, and the label band has no
  boundary left at all — the bottle's own edge lines through that band were
  white too and went with it. Recovered 156 of 65,536 pixels.
- **A morphological close** bridges the lid stripe, but at a radius wide enough
  to do that it also bridges the gap under the dot of the "i" — letter spacing,
  painted white, looking like a smear.
- **Filtering those candidates by the colour ringing them** (bottle is warm,
  wordmark is navy) fixes the smear and *still* misses the label band, because
  that band is ringed by both the amber bottle and the navy wordmark sitting on
  it.

What works is rebuilding the bottle instead of hunting for gaps. The body is a
single flat colour, `#F7C76D`, that nothing else in the mark uses. Take those
pixels, drop specks, and the **convex hull** of what remains is the bottle — a
rotated rectangle with a rounded base, convex enough that a hull traces it
within a pixel or two. Every transparent pixel inside that hull is interior
white. The lid stripe sits just outside the hull, so the close-and-colour-filter
still earns its keep for that one.

Recovered pixels are **composited over white, not painted white** — a flat
overwrite discards anti-aliased edges and changes how the mark looks on the
white surfaces it actually sits on. Verified bit-identical on white for all
three assets, so the masthead, the footer chip and the sharing card are
untouched.

`apple-touch-icon.png` is flattened onto opaque white outright, because iOS
composites a transparent home-screen icon onto **black**.

## The message form

The form on the Contact page is ours, not a Google Form. Web3Forms emails each
message to the address its key was set up with. The key is in `contact.html`
and is meant to be public. The sending is at the end of `site.js`. To test it,
send a real message from the live page.

## The volunteer form

The button in the Volunteer section links to a Google Form.

Volunteer submissions are handled by `automation/MedLit.gs`: it copies each one
to a Volunteers tab, emails you an alert, and sends the volunteer a
confirmation. That file has its own setup notes at the top.

## Working across pages

- **The header and footer are copied into every page.** Change one, change all
  eleven. `check_numbers.py` fails if the menus differ.
- **Bump `?v=` in every page** when `styles.css`, any script, or anything in
  `lang/` changes.
- **Links to other sites open in a new tab:** `target="_blank" rel="noopener"`.
  Our own pages and PDFs stay in the same tab.
- **The home page counts are typed in `index.html`.** The real figures are the
  dated deliveries on `partners.html`. After adding a delivery or a partner, run
  `python3 .github/scripts/check_numbers.py`; it says what to change.
- Old links to sections of the one-page site, such as `/#guides`, are sent to
  the right page by a small script in the head of `index.html`.

## Languages

The pages are written in English. `lang.js` swaps the words when someone picks
another language, and remembers the choice in that browser.

**To check a language that is still off,** open
<https://medliterate.org/?languages=all>. The menu then shows every language, in
that tab only.

**To turn a language on,** change its `live: false` to `live: true` at the top of
`lang.js` and bump `?v=`. The menu appears by itself. This also turns on that
language's recordings on the guide pages.

**To fix a translation,** put it in the "Your fix" column of
`translations/MedLit Translations.xlsx`, run `python3 translations/build.py`, and
bump `?v=`. `extra.csv` has the short lines the sheet does not cover, such as
"In {n} days"; those were drafted here and need checking too.

**When English words change on a page,** change them in the sheet as well.
A line with no match simply stays in English.

**To add a language:** a tab in the sheet, a column in `extra.csv`, its words in
`links.json`, a line in `TABS` in `build.py`, a line in `LANGS` in `lang.js`, then
its flag, guide PDFs, pictures and recordings, and its PDF names in `games.js`.

## The games

All the words, lines and label parts are at the top of `games.js`. The word and
the daily question go by the day of the month. A licensed health professional
checks any new or changed one first. The word stays in English in every language.

The daily question gives one try a day, kept in the visitor's browser. The wheel
shows real players only, from `/api/plays`. If that cannot be reached the wheel
stays hidden.

Each round ends on "See your results": a ring with one piece per question, the
score, and the ones to look at again. In "Find it" only the first tap on each
question counts.

**Motion inside the blocks** is section 35 of `styles.css`, plus `MedLit.move()`
and `MedLit.resize()` in `lang.js`. Anything that hides something first goes
inside that section's `prefers-reduced-motion` block, so people who asked for
less motion see it straight away.

### The player counter

`worker/index.js` runs on Cloudflare, only for `/api/` addresses, and keeps two
totals a day. `wrangler.jsonc` tells Cloudflare to publish the site with it, and
`.assetsignore` lists the files that stay off the website. The deploy command in
Cloudflare has to be `npx wrangler deploy`. If a build fails, the last good
version of the site stays up. To take the counter out, revert the commit that
added it; the wheel then hides itself.

## The chapter page

`chapter.html` is for someone starting MedLit where they live. Its own rules are
section 23 of `styles.css`.

**To update the starter kit or the templates,** replace the file in
`assets/chapter/` and keep its name, so old links still work. Then change the
"Updated" line under the buttons.

The interest form, shareable volunteer form and monthly check-in have no links
yet, so the page shows none. Each spot has a short comment in `chapter.html`
saying what goes there.

Two notes worth keeping:

- Form 3 is **not** the same form as the volunteer one in the section above.
  That one has no chapter field, so submissions through it cannot be credited
  to a chapter. Keep them separate.
- Form 4 should collect the same fields a partner card shows — date, partner,
  total, and the split by language — or a check-in cannot be turned into a
  distribution row without emailing the chapter back.

## The events section

Each event is a `<li class="event">` on the home page. `data-day` drives the
countdown, counted in Houston's days. After `data-until` the event removes
itself, and the section goes with the last one.

For the next event:

1. Copy the `<li>` and change the words, the date tile, `data-day`, `data-until`
   and the Google Calendar link (its times are in UTC).
2. Copy the `.ics` file in `assets/events/` for Apple and Outlook.
3. Change the line above the header, `<p class="notice">`, on **every page**. It
   has its own `data-until`.

## The home page tools

- **The counts** link to the pages behind them.
- **The guide picker** is a plain list of links (`.picker__all`) that the script
  turns into buttons. To add a guide, copy one `<li>`.
- **Today's games** come from `games.js`. See "The games".

## In the news

`#press` holds one article, as a single card rather than a grid with holes in
it. When a second piece lands, make the `<a class="press__item">` an `<li>`
inside a `<ul class="press__list">`; the card styles carry over.

**The headline is reproduced word for word**, including its length and the
fact that it names one person. That is the outlet's editorial choice, not
ours to tidy. A headline is a quote, like the testimonials.

## Installed skills

`.claude/skills/` holds third-party design-reference skills for anyone who opens
this repo in Claude Code. Nothing in them runs on its own or is published with
the site — `.claude/` is a dot-directory, so GitHub Pages skips it.

| Skill | From | What it is for |
|---|---|---|
| `frontend-design` | anthropics/claude-code | Distinctive visual direction. The most useful one here — see the note below. |
| `anti-ui-slop` | github/awesome-copilot | A design contract and a finish gate to run before calling a UI done. |
| `web-design-reviewer` | github/awesome-copilot | Structured critique of a rendered page. |
| `web-design-engineer` | ConardLi/garden-skills | Workflow: design read, system declaration, v0, build, verify. |
| `taste-skill` | leonxlnx/taste-skill | Anti-template landing-page direction, audit-first on redesigns. |
| `minimalist-skill` | leonxlnx/taste-skill | The `minimalist-ui` recipe. |
| `brutalist-skill` | leonxlnx/taste-skill | The `industrial-brutalist-ui` recipe. |
| `frontend-ui-ux` | code-yeongyu/oh-my-opencode | Taste router, palettes, accessibility critique, Lighthouse workflow. |
| `ui-ux-pro-max` | nextlevelbuilder | Searchable database of UI styles, palettes, font pairings. |
| `gsap-core` | greensock/gsap-skills | GSAP's core API, for reference. |

**Four from that list were deliberately not installed**, because this site is one
HTML file and one stylesheet with no build step:

- **shadcn** — a React + Tailwind component registry installed through a CLI.
  There is no React, no Tailwind, no `package.json` and no build here. It has
  nothing to attach to.
- **mobile-app-ui-design** and **swiftui-skills** — native iOS and Android
  patterns and Swift code.
- **material-3-skill** — Material Design. Its elevation, ripple and pill-shaped
  components would fight this page's visual language in every direction at once.

**These are references, not authorities**, and several of them contradict each
other and this project. Where they disagree with the design notes below or with
the MedLit style guide, the notes below win. Specifically:

- `premium-frontend-ui` asks for preloaders, scroll hijacking, custom cursors
  and magnetic buttons. On a page whose primary audience is older adults on
  library wifi, every one of those is a cost with no return. What was taken from
  it: extreme type-scale contrast, `transform`/`opacity`-only animation, and
  guarding hover effects behind `@media (hover: hover) and (pointer: fine)`.
- `minimalist-skill` prescribes warm bone off-white with an editorial serif —
  which is the exact look this site just moved away from, for the reason in
  the design notes. What was taken from it: the motion spec (`IntersectionObserver`,
  `translateY`, 600ms, `cubic-bezier(.16, 1, .3, 1)`).
- `brutalist-skill` is installed because it was asked for, and is not applied.
  Analog degradation effects and extreme density are the opposite of what this
  audience needs.

The one that changed the design outright is `frontend-design`, which says: *"AI
generated design right now clusters around three looks: (1) a warm cream
background (near #F4F1EA) with a high-contrast serif display and a terracotta
accent … (3) a broadsheet-style layout with hairline rules, zero border-radius,
and dense newspaper-like columns."* The previous version of this site was bone
`#F3EEE3`, a transitional serif display, hairline rules and zero radius — both
of those clusters at once. It was executed well and it still belonged to nobody.
That is what the current version is a reaction to.

## MCP servers

`.mcp.json` registers the 21st.dev MCP server for anyone who opens this repo in
Claude Code. It reads the key from `API_KEY_21ST` in your environment rather
than storing it, so nothing secret is committed. Set the variable, then restart
Claude Code and approve the server when prompted.

## Deploying

**GitHub Pages** — Settings → Pages → Source: *Deploy from a branch*, pick the
branch and the `/ (root)` folder. Live in a minute or two.

**Netlify** — drag the folder onto the Netlify dashboard, or connect the repo
and leave the build command empty with the publish directory set to `/`.

**Links leave off `.html`**: write `href="guides"`, and `href="./"` for the home
page. The files keep their `.html` names, and old `.html` addresses still work.

To preview locally, run `python3 tools/preview.py` in this folder and open
<http://localhost:8000>. Do not open `index.html` straight off disk: the links
need a server to find the pages.

## Design notes

**The idea.** MedLit's whole argument is that a document should be readable. So
the page is built out of MedLit's own materials rather than out of a house
style:

- **Pharmacy amber, at full strength, as a field.** Not a 4px accent. It is the
  one colour nobody else in this category owns, because it is the colour of the
  bottle in the logo.
- **The numbered callout disc from the printed guide.** A navy circle with a
  white numeral, pointing at something and saying what it means.
The register is deliberate. The two people this page has to convince are an
activity director at a senior community and a library programming lead, both
deciding whether to hand a room full of their people over to students. Loud and
legible reads as confident. It also happens to be the thing MedLit sells.

Five rules hold it together:

1. **Two typefaces.** DM Sans for `h1` and `h2`, Schibsted Grotesk for
   everything else.
2. **Amber carries dark ink only.** White on amber is 1.7:1, and `--ink-2` on
   amber is 4.1:1. On amber the secondary voice is `--navy-deep`.
3. **The callout disc** — a navy circle with a white numeral, lifted from the
   printed guide. One home now, in "How we check it". See below.
4. **Spend the boldness in one place.** The amber field is the loud thing, and it
   only stays loud because everything under it is quiet.
5. **Nothing needs JavaScript to be read.**

**One left rail.** Every section starts at the same x, from the masthead to
the footer, and the only thing that varies is how far right the content runs.
`.read` used to be a narrow box centred in the *viewport*, which put its left
edge 266px inside the flush-left sections above and below it — centred is not
the same as aligned, and next to a run of flush-left blocks it reads as shoved
right with a dead strip down the left of the page. `.read` now has the exact
geometry of `.wide` and caps its *children* at the reading measure instead.

The related trap, which has now caught two elements: **never put a `max-width`
on an element that also carries `.wide`.** It overrides `.wide`'s own max-width,
and `margin-inline: auto` then centres the whole block away from the rail. Cap
an inner element instead. `.hero__head` and `.measure__inner` are both nested
for this reason.

**Rhythm.** The variation down the page is deliberate, and it is the part
easiest to destroy by adding one more section in the "house style". In order:
amber field, thin routing strip, one enormous statement alone on the screen,
three columns of what we do, a counts ledger, a full-bleed amber band for the
comprehension promise, guides on a
recessed band, two-column workshops, a deliberately narrow and quiet checks
list, full-bleed reversed host, volunteer on
a band again. If everything becomes the same frame, the design is gone even if
every colour is still correct.

**Colour.** The navy and the amber are the logo's own — the wordmark and the
pill bottle's cap.

| | | |
|---|---|---|
| `#FFFFFF` | stock | the page and the cards |
| `#F6F5F1` | recessed | the bands under guides and volunteer |
| `#14161C` | ink | body copy and headlines |
| `#4A4F5C` | soft ink | captions and secondary copy. Never on amber |
| `#0B3EA0` | brand navy | links, rules, primary actions, callout numerals |
| `#062563` | deep navy | the reversed sections, the footer, ink on amber |
| `#F4A838` | bottle amber | the hero field, the kicker bar, annotation rules |
| `#FFE0A8` | pale amber | the fill on the one line that matters |
| `#A05A04` | dark amber | the only amber legible as text on white, held in reserve |
| `#DCDDE2` | rule | the hairline that draws most of the structure |
| `#A9ADB8` | firm rule | held in reserve for anything that needs a hard edge |

Everything used on the page was measured in a rendered browser. The floor is AA
and most pairs clear AAA: ink on stock 18.1, ink on amber 9.1, navy-deep on
amber 7.2, navy on stock 9.5, soft ink on stock 8.2, amber on navy-deep 7.2.

**Type.** Two families, self-hosted, latin subset, no CDN. DM Sans sets the
headline and section headers. Schibsted Grotesk sets everything else, through
`--sans` and `--display`. To change the headline face, edit `--head`.

Three typographic rules that are easy to undo by accident:

**Emphasis is the family's own italic.** Both families have a real one, which is
another reason not to bring in a serif to get one.

**Monospace is not a label style.** Where a small label is needed it is Schibsted,
letter-spaced, uppercase, at `.78`–`.8rem` — see `.kicker`, `.facts dt`, `.k`.
Monospace on this page means "this is transcribed from a real document", nothing
else.

**The scale is six sizes**, all tokens in section 2 of `styles.css`: `--t1`
headline, `--t2` section header, `--t3` card title, `--body`, `--small` and
`--num` for big numbers. Use one of them for anything new.

**Section spacing is one rule**, section 25. Do not set padding or a header
margin on a section of its own.

**The callout disc** is the printed guide's own mark: a navy circle with a white
numeral, pointing at something and saying what it means. It used to appear in
three places; two of them left with the label and the before/after panel, so its
one remaining home is the two commitments in "How we check it".

One use is thin for a repeating mark, and that is worth knowing rather than
papering over. If a section ever arrives that genuinely points at something and
explains it, this is the mark for it. Do not sprinkle it on things that are
neither a document nor a claim just to make it recur — section folios
(`§ 01`, `§ 02`) were tried that way and removed, and they are the warning: page
numbers on a page that has one page are decoration wearing the costume of
structure.

**The signature moves**, so that edits keep them:

- **The amber field.** The page opens on the bottle's own colour at full
  strength carrying the largest type on the site, and that is the entire hero.
- **The kicker bar.** A short amber block in front of every kicker —
  `.kicker::before`. One ornament, repeated, which is what makes it a system.
- **The amber rule.** A 4–5px amber bar: over each "what we do" column, down the
  left of each check, above the turn in "Our why". It is the page's one repeated
  structural mark.
- **`--r` is 4px, everywhere.** One radius, on controls and cards. That is the
  entire radius system.

**Motion.** Blocks settle in as they enter the viewport and let go as they
leave — **every time, both directions**, not once on first sight. (On phones and
tablets they fade in once and stay, so fast scrolling never shows a blank page.) `opacity` and
`translateY` over 550ms on `cubic-bezier(.16, 1, .3, 1)`, driven by
`IntersectionObserver`, which is never unobserved. Only `transform` and
`opacity`, so it composites and never reflows.

Three details are what make it read as considered rather than as twitch, and
they are the easy ones to break:

1. **The transition lives on the base rule**, not only on `.is-in`. With it only
   on `.is-in`, a block fades in gently and then snaps out.
2. **`--rv` is the direction**, set from JavaScript on every crossing from
   `entry.boundingClientRect.top`. A block leaving past the top of the screen
   carries on upward; one leaving past the bottom goes down. The movement always
   agrees with the scroll.
3. **The observer band is inset 7% top and bottom** (`rootMargin`), so a block
   commits to being in or out instead of flickering across an exact boundary.

`.js [data-reveal]:focus-within` sets `transition: none` as well as full
opacity. Tabbing into a block that has scrolled out puts it on screen *now* — a
keyboard user should never spend half a second watching the thing they just
focused fade up. Verified by tabbing 30 stops through the page and checking that
none of them land in a block below full opacity.

Hover effects sit behind `@media (hover: hover) and (pointer: fine)` so a touch
device never gets a stuck hover state, and the whole reveal system is inside
`@media (prefers-reduced-motion: no-preference)`.

The important part is how it fails. The stylesheet only hides a block before
revealing it when the `js` class is on `<html>`, and a script in the `<head>`
sets that class **only if `IntersectionObserver` exists**. The script that does
the revealing is wrapped in a `try`/`catch` that strips the class again if
anything throws. Without JavaScript, or with a broken script, nothing is ever
hidden — so there is nothing to strand.

**Writing.** Every piece of text a person reads follows the MedLit style guide.
That means the website, the emails and form copy in `automation/MedLit.gs`, the
logging dialogs, and error messages — not just the page.

- Short declarative sentences. Vary the rhythm. Fragments are fine for emphasis.
- Second person. "Your prescription label", not "the patient's medication".
- Concrete nouns. "Prescription labels, lab results, insurance letters", not
  "health information".
- Blame the system, not the person. The documents were badly designed and
  nobody explained them.
- Periods instead of em dashes.
- Headings state something rather than label it.
- No "empower", "leverage", "impact" as a verb, "solutions", "innovative". No
  "not because X, but because Y".
- No claim we haven't earned. Comprehension scores get reported with their
  denominator, as "16 of 23", never as a bare percentage.

If you edit copy, read it aloud first. If you wouldn't say it to someone's
face, rewrite it.

## Two things that were built here and removed. Twice.

Both worked. Both are the kind of thing a future editor rebuilds without
knowing why they went, so:

**The interactive prescription label.** Lines that rewrote themselves into
plain English when you chose them — a pure CSS checkbox toggle, no JavaScript
needed, keyboard-operable for free. It was the most impressive thing on the
page.

**The "same sentence, twice" panel.** One line of pharmacy shorthand on navy,
its plain version beside it on stock, large type and almost no chrome.

They were cut for the same reason both times: **the guides already do this
job**, on paper, reviewed by a licensed professional, printable, and free to
hand out at a front desk. A widget that demonstrates the product ends up
standing in front of the product. The before/after had a second problem — one
fixed example is a slogan, not a demonstration. It would earn its place as
something that changes, a literacy fact rotating daily, and not before.

If MedLit ever wants a **quick interactive guide** as a genuine format
alongside the printed ones, that is a real idea. It gets its own page and its
own reviewed content, not a slot in the hero.

IBM Plex Mono went with them. It existed to give transcribed documents their
own voice, and there is nothing left on the page being transcribed.

## The work so far, and what we measure

**Two kinds of number, two separate places, on purpose.** A count of guides is
not a count of people helped, and putting them under one heading is how that
line gets blurred.

### The counts live on the partners

There is no "Our impact" band any more. It was four events, each five centred
stat blocks, about four screens of scrolling, with "Guides handed out" printed
four times and the total set the same size as its own parts — so nothing on the
page said 160 was 90 and 70 added together.

The counts belong to the partners, so they sit on the partner cards now: the
running total and the dated distributions are in each partner's pop-up. The
totals on the home page must match them, which CI checks.

**Every distribution carries its date** in a `<time datetime="…">`, so the
machine-readable date and the printed one can never say different things. A
distribution with no date is not published with a guessed one — a wrong date on
a funder-facing count is worse than no date at all.

**Dates go in, operational notes stay out.** How a drop happened — courier,
dropped off in person, left with a named staff member — is internal and does
not belong on a public page.

A second visit to a place we have already been is **its own `<li>`**, not an
edit to the first one. The first is what happened that month and it stays true;
overwriting it would quietly delete the history and leave the page unable to
say the partnership continued.

The split does real work: the site claims its languages in three other places —
the intro, "What we do" and "Reviewed before release" — and this is the only
one that proves them with a number. Keep the two in step: a language named up
there but never in a distribution down here is a claim with nothing behind it.

**The bar is drawn by the script from the figures printed under it**, as
flex-grow set to the raw counts, so it cannot drift from them and there is no
percentage to recompute. With JavaScript off it never appears and the figures
stand alone, which were always the real content.

**`check_numbers.py` watches `<section class="where">`** now that the counts
moved there. It still splits on a literal `<li>` and still reads
`class="tally__n"` and `class="tally__part"` — which is why those `<li>` carry
no attributes, never nest another `<li>`, and why neither class takes a second
class name. This matters more than it did: a broken split now sits behind a
dropdown, so nobody sees it until they open that card.

### What we measure — the comprehension promise

This band is about scores, and there are none yet. It reads *"Our first
comprehension numbers arrive with our first workshops."* That sentence is one
word longer than it used to be: "Our first numbers" stopped being true the moment
the counts above went live, and a sentence contradicting the section above it
costs more than it saves.

When there are scores, they go in the same band in this shape:
`<b>16 of 23</b> participants improved their comprehension score.`

**The denominator is not optional.** "16 of 23", never "70%". A percentage with
no bottom number is a claim the work has not earned, and a library programming
lead or a funder can tell.

**What may never be claimed here**, whatever the numbers say: better adherence,
prevented errors, changed health outcomes, "clinically proven",
"research-backed". Comprehension scores are what gets measured, so comprehension
scores are what gets reported.

### The guard

`.github/scripts/check_numbers.py` runs on every push and pull request via
`.github/workflows/check-numbers.yml`, and enforces two things:

- **every row's split adds up to that row's headline.** Publish 160 over 90/70,
  change one and forget the others, and the site is quietly publishing arithmetic
  that does not work. Checked per row, so adding a second event cannot mask a
  broken first one.
- **no bare percentage in the visible text** — the denominator rule, mechanically.
  It strips tags and comments first, so it reads what a person reads: a
  percentage in a code comment is fine, one on the page is not.

Run it locally, unchanged: `python3 .github/scripts/check_numbers.py`. Four
failure modes are tested — broken row arithmetic, a broken row hidden behind a
second good one, a bare percentage anywhere on the page, and the counts section
being renamed out from under it — plus the false positive it would otherwise hit
on the `%20` escapes in the mailto link.

It replaced `impact-placeholder.yml`, which watched for the placeholder sentence
*"Our first numbers arrive with our first workshops"* and opened an issue if it
outlived the first workshop. **That worked** — it fired on 2026-08-17, the first
Monday after the deadline, and opened issue #1. A check that can only fire once
is finished once, so it was retired for one that guards the mistakes you make
while editing numbers, which is the only time anyone touches them.

## Adding a guide

**One card per guide, not per language.** A translation is the same guide, so it
is a badge on the card and not a second card. Pressing a badge downloads that
language's PDF — nobody should open a page and then hunt for the file.

1. Put the PDF in `assets/guides/`.
2. Add a picture of its first page for each language, 720px wide, named like
   `label-en.webp`. Then copy `lab-report.html` for the guide's own page, and add
   its parts, questions and PDF names to `games.js`.
3. In `guides.html`, find `<!-- ADD NEW GUIDE CARDS HERE -->` and copy the
   `<li class="guide">` block above it.
4. Change the title, the alt text, the description, the `<dd>` facts, the cover
   `src`, `data-cover`, and the `href` on every link. The picture
   and title open the guide's page; the badges open PDFs. Give each badge its own
   `data-goatcounter-click` name.
5. Set `data-topic` (`medications`, `lab-results`, `insurance`,
   `chronic-conditions`) and `data-keywords` — the words someone would actually
   type that are not already in the title or the blurb. Put the translated
   title in `data-keywords` too, so a search in Spanish finds the card.

**That block is the whole entry.** The search box, the filter chips and the
result count all read themselves off the cards, so a new guide brings its own
chips with it. A new topic slug gets a Topic chip; a new `<a class="lang">` with
its own `data-lang` and `data-lang-name` gets a Language chip, labelled in its
own script (Español, Tiếng Việt, Türkçe, فارسی) so people can find their
language without reading English. There is no second list to keep in sync.

A `data-large-print` attribute on a card adds the "Large print available" tag.
Only put it there when a large-print version genuinely exists.

The filter bar is `hidden` in the markup and the script unhides it once the
cards have been read. Without JavaScript there is no search box that swallows
what you type and no chip that does nothing — every guide is simply on the page,
which is rule 4 doing its job.

No CSS changes, ever. While there is only one guide it gets the full width and a
large cover, because the guides are the only real proof of work on the page and a
lone one shouldn't sit in a half-empty row. Add a second and both fall back to an
even grid; add ten and they wrap. That switch is a single `:has()` rule in
`styles.css` under "The guide shelf".

Then add the same links to the picker on the home page (`.picker__all`). The
language buttons, search, and share box on the guides page read the card itself.

## Adding a partner

"Where to find our guides" is a grid of small cards. Clicking one opens a
pop-up with the partner's details; the running counts live at the top of it.

1. Copy one `<li class="partner">` with its `.pcard`, and one matching
   `.pdetail` panel in `.pdetails` below. **They share an `id`** — the card's
   `href="#p-x"` and `data-opens="p-x"` both point at the panel's `id="p-x"`.
   The street address links to Google Maps: put the partner's name before the
   address in the link so it opens the right building, then click it to
   check (TEAM in Tomball has no name, because the name opens their shop). A PO
   box stays plain.
2. Add the name to **both** `<ul class="ribbon__set">` lists above, in the
   same order. The ribbon is one list printed twice — the second copy only
   exists so the loop's seam lands off-screen, and a name missing from one of
   them makes the loop jump.

**Restoring a panel is stateless, and it has to be.** Each panel carries its
own marker on itself, and closing puts back whatever is in the dialog right
then. Tracking "the open panel" in a variable cannot be made correct:
`close()` flips `open` at once but fires its `close` event on a later task, so
an open landing in between overwrites the variable and the earlier panel is
never put back — not on the next close either. It is simply gone from the
page, and the card that owned it never works again. Sweeping the dialog has no
such window and is idempotent.

**The pop-up is progressive, not required.** The panels are ordinary blocks
in the page and the cards are plain jump links to them. The script lifts the
one you asked for into a `<dialog>` and puts it back on close, so there is
exactly one copy of every panel and nothing to keep in sync. With JavaScript
off — or if the script throws, or `showModal` is missing — the panels are
simply visible and the links jump to them. That is rule 4 doing its job.

`<dialog>.showModal()` brings Escape, the backdrop, the focus trap and
inert-ing the rest of the page with it. Clicking outside is the only piece it
does not give you, and that is the one listener added by hand. On a phone the
same panel becomes a sheet off the bottom edge.

**The impact box leads the panel** and is the one place on this page a count
is allowed to be loud. Its headline and language breakdown are summed by the
script from the dated distributions further down the same panel, so it cannot
claim something those rows do not say.

**Check the website link against the organisation's own site before
publishing it.** A wrong link sends someone to a stranger.

**Logos live in `assets/logos/`**, one PNG per partner, fitted inside 420x140
and used in three places: the card, the pop-up and the ribbon. A partner with
no logo gets a navy line drawing of what it is (a church, a loaf, a book) in the
same white box in all three. Swap each `<span class="…__logo">` for an
`<img class="…__logo">` the day a real logo arrives. Icons and logos move the
same way on hover: do not give one something the other does not have.

**They come in every shape**, so both axes are capped and `object-fit:
contain` does the rest: Fort Bend's is a 4:1 wordmark, Abba's House is square,
TEAM's is taller than wide. Sizing on height alone would make the wordmark
five times the width of the square mark. `align-self: flex-start` matters too
— without it the card's flex column stretches every chip to the full card
width and each logo floats in a plate three times its size.

**The white chip is not decoration.** These are other people's files, some
with transparency and some flattened onto white, and a flattened one would
show as a pale rectangle on the card's warm grey or a bright slab on the
ribbon's navy. One chip, and they all sit on the same ground — the footer
already does this for MedLit's own wordmark.

**Workshops are marked on the distribution they happened at**, with a
`<p class="drop__workshop">` inside that `<li>` — not on the `<li>` itself,
which has to stay bare for `check_numbers.py`. The strip above counts those
markers, so adding a workshop is one line in one place.

**The delivery list** ("Where every guide went.") is built by the script from the
dated deliveries in the panels. Add a delivery to a panel and it appears.

**The map's language buttons** read the same panels. If a delivery is not split
by language, say what it covers on the panel itself: `data-langs="EN ES"`.
Partners get a map pin once they have guides.

**The map** on `partners.html` is an inline drawing made from U.S. Census
outlines, so it loads nothing from outside and sets no cookies. A new partner
needs a numbered dot and a list row with the same number; the comment above the
map says how to turn a latitude and longitude into a position.

The partner count on the home page is the number of cards. For a confirmed
partner with no card yet, put `data-more="1"` on `<ul class="partners">`.

## The ribbon

**It is a scroll container the script nudges, not a CSS animation.** That one
decision is what lets all four behaviours share a mechanism: the loop moves
`scrollLeft`, and a trackpad swipe, a finger drag and the arrows move the same
property — so "carry on from where they left it" needs no bookkeeping at all.

- **Every name is a button** that opens the same panel its card does, through
  the same `data-opens` attribute. Focus goes back to the *card*, never to the
  ribbon's button: those are `tabindex="-1"` inside an `aria-hidden` band, and
  parking focus on one would leave it somewhere a screen reader has been told
  does not exist.
- **It scrolls forever in both directions.** The track is the list printed
  **three** times and the position is kept inside the middle copy — wander
  past a copy's width and it jumps back by exactly that width, which is
  invisible because the copies are identical. Three copies, not two: wrapping
  needs somewhere to wrap to, so the track must stay wider than the window by
  at least one copy, and with two copies that means a single copy has to beat
  the viewport, which this list does not on a 2560px display. Wrapping at the
  very edge is also not enough — a swipe left decelerates into `scrollLeft` 0,
  the browser clamps, and the momentum dies before a wrap can fire. Parked in
  the middle there is a full copy of runway each way.
- Mouse over it, it stops. Mouse off, it goes again.
- A scroll of their own holds the loop off for a second after they stop.
- The arrows are mouse affordances: `tabindex="-1"`, inside an `aria-hidden`
  band, because every name in the ribbon is a card below with more besides. A
  screen reader gets the real thing rather than a duplicate it cannot act on.
- Under `prefers-reduced-motion` the loop never starts. The row is still there
  and still scrollable by hand; it just never moves on its own.
- With the script off nothing moves, and it is still scrollable by hand.

**It is the only thing on this page that moves on its own.** Do not add a
second.

## When you have photographs

There are none on this site yet, and there is no placeholder pretending to be
one — a dashed grey box reading "photo goes here" on a live nonprofit site
reads as unfinished, which is worse than reading as spare. What exists instead
is **the layout that will hold them**, so adding the first real photograph is a
markup change with no CSS to write.

**Two slots**, both marked in `workshops.html` with a commented-out
`<figure class="shot">` and full instructions:

| Slot | Where | What to shoot |
|---|---|---|
| One | inside `.workshops__grid` | A session happening. A volunteer and a participant, heads down over a real document, hands and paper in frame. |
| Two | inside `.host__grid` | The room. Wide, from the back, mid-session. |

Each of those sections is a two-column grid today. **Uncomment a `.shot` and it
makes room on its own**: slot one becomes three columns, and slot two takes the
drawing's place. The `:has()` rules in section 19 of `styles.css` do that, so
there is nothing to edit. Verified by dropping a
stand-in image in and measuring: three columns at 1440px, one column at 768 and
390, no overflow at any of them. A browser without `:has()` keeps two columns
and stacks the figure, which is a perfectly good outcome.

Practical notes:

- **Get written permission before publishing anyone's face**, and keep it on
  file. Non-negotiable when the people in frame are at a senior community. Shots
  of hands and documents avoid the question entirely and are often the better
  picture anyway.
- Landscape, roughly 3:2. Export about 1600px wide, JPEG quality ~82, into
  `assets/photos/`.
- Keep real `width` and `height` attributes so the page doesn't jump while it
  loads.
- `loading="lazy"` on both of these. They are well below the fold.
- Alt text describes what is happening, not what the file is: "A MedLit
  volunteer and a participant reading a prescription label together at a table",
  not "workshop photo".

## No empty half

On a wide screen, no block should have words on one side and nothing on the
other (section 36 of `styles.css`):

- `.duo`: words on one side, a picture, list or drawing on the other.
- `.headrow`: a heading with its one line beside it, over a full-width block.
- `.art`: a drawing. Hidden under 60rem, where there is no gap to fill, and
  always `aria-hidden`. Anything people need to read goes in the words.
- The two articles are centered instead.
- A title with no line beside it, over a full-width block: `class="mid"`, so it
  is centered over the block on a wide screen.
- Never put a title alone on one side of a long list or a paragraph: the space
  under it stays empty. Put the title, words and button together with a drawing
  beside them (`.host__grid`), or put the title and drawing on top and the list
  full width under both (`.facts--two`, `.sent`).

The picture beside the home page picker, the score ring on the Games page and
the growth chart on the partners page are drawn by the scripts from what is
already on the page, so there is nothing to update. The story on the about page
is a plain list: add a line when something big happens. The footer menu repeats
the top menu on all 11 pages.

## Adding a section

Add it to the page it belongs on. Give the section a unique `id` and a heading.

Then make a real decision about its width and weight, because there is no
house frame to drop it into and that is on purpose:

- `.wide` if it uses the page — a grid, artwork, a table of facts.
- `.read` if it is something to read. Two columns of prose at 84rem is not.
- Reverse it (navy ground, `--on-navy` text) only if it deserves the weight.
  There is one reversed section and one full-bleed two-tone section already;
  a third would spend what they buy.

Do not give a new section a kicker and a definition table just because other
sections have them. Sameness is the thing this design was rebuilt to get rid of.
And keep the boldness where it is: the amber field is the one loud thing on this
page, and it only stays loud because everything under it is quiet.

## Sharing

`assets/og-image.jpg` is the card that appears when the link is pasted into a
message, an email, or a social post. It is rendered from the site's own fonts and
colour variables, so it cannot drift from the page.

To regenerate it: build a 1200x630 HTML card, screenshot it headless at exactly
that size, and save it as JPEG.

```
python3 -m http.server 8000
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless \
  --screenshot=og.png --window-size=1200,630 http://localhost:8000/card.html
```

Serve it over HTTP rather than opening the file off disk — the self-hosted fonts
won't load over `file://`, and the card would silently render in a fallback face.

The `og:` and `canonical` URLs in each page point at `https://medliterate.org/`.

## Accessibility notes

These aren't decoration — please keep them when editing:

- Body text is 18px minimum (`html { font-size: 18px }`); everything else scales
  from it in `rem`. The only type below that is structural chrome — kickers,
  definition terms — which never goes under 14px
  and is never something you read a sentence of. The masthead nav is at full
  body size and sentence case on purpose: small letterspaced caps would have
  suited the imprint, but the people this page is for should not have to squint
  at the navigation.
- Every text/background pair on the rendered page meets WCAG AA. Verified in a
  real browser rather than by eye: 90 visible text nodes measured at 1440, 768
  and 390px, none below its threshold. Amber is light, so it always carries
  dark ink, never white.
- Fully keyboard navigable, with a skip link and a visible focus ring that flips
  to amber on the reversed sections and the footer.
- Every section contributes exactly one visible `<h2>` to the document outline.
  There are no headings hidden off-screen any more: "Our why" carries its heading
  as `.section-mark`, small on purpose because the statement below it is the
  display type and two things that size would fight.
- Nothing on the page is a custom widget. Every interactive element is a link,
  so there is no keyboard handling to get wrong and no ARIA to get wrong.
- Responsive down to a 320px-wide screen, checked at every 5px step from 320 to
  1920. Overflow is measured two ways, and the second one matters: `scrollWidth`
  against `clientWidth` on the document, **and on every element**. A headline can
  spill past its own content box into the gutter while the document still
  measures clean — that is exactly how a real bug hid here once, so both checks
  now run.

- **A word can overflow while the web font is still loading.** `font-display:
  swap` paints the fallback face first, and the system-ui fallback runs about
  16% wider than Atkinson — enough to push "Understanding" and the footer email
  past the edge of a 320–450px phone and let the page scroll sideways until the
  real font arrives. On library wifi that is seconds, not a flicker. Swept at
  every 5px from 320 to 1920 with `**/*.woff2` blocked, which is the worst case.

  The fix is `overflow-wrap` — but **`break-word` is not enough**, and that
  distinction cost a round of debugging. `break-word` breaks a long word
  visually while leaving the element's *min-content* width unchanged, so the
  flex and grid items above it still refuse to shrink and the overflow
  survives. `overflow-wrap: anywhere` reduces min-content too. Flex and grid
  items also need `min-width: 0`, since they default to `min-width: auto` and
  will not go below their content without it. Both are on the footer contact
  links; headings get the simpler `break-word`, which is sufficient there
  because they are not flex items.

- **`rem` inside a media query does not mean what it looks like.** It always
  resolves against the browser's initial root font size of 16px and ignores
  `html { font-size: 18px }`. So `@media (max-width: 22.5rem)` meant 360px, not
  405px, and every phone between 361px and 400px fell through the gap with an
  oversized headline. The small-screen breakpoint at the bottom of `styles.css`
  is written in **pixels on purpose**. Don't tidy it into rem.

- **Print gets the whole page.** Because a block fades back out once it leaves
  the viewport, anything off-screen at the moment of printing would come out
  blank. `@media print` forces every `[data-reveal]` back to full opacity.
  Someone handing this page round a staff meeting is a real thing that happens. Watch for `minmax()` grid tracks — a bare `minmax(26rem, 1fr)`
  cannot shrink below its own minimum and will force a 468px column onto a 360px
  screen. The guide shelf uses `minmax(min(26rem, 100%), 1fr)` for exactly that
  reason.
- Every link and button is at least 44px tall on a phone. Measured, not
  assumed — the nav and the footer contact links both used to fall short.
