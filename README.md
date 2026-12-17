# MedLit — website

Single-page static site for MedLit. Plain HTML + CSS, no frameworks and no build
step, so it deploys as-is.

```
index.html                       the front page (plus ~40 lines of inline JS)
chapter.html                     Start a chapter — the only other page
styles.css                       the whole stylesheet
assets/medlit-logo.png           stacked lockup — header and footer
assets/medlit-logo-vertical.png  full lockup with tagline — source for the icons
assets/favicon.png               browser tab icon
assets/apple-touch-icon.png      iOS home-screen icon
assets/fonts/                    self-hosted woff2 (2 files, ~65 KB total)
assets/guides/                   guide PDFs and their cover images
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

## The volunteer form

Two links point at the same Google Form: the third of the three doors at the
top of the page, and the button in the Volunteer chapter. If the form link ever
changes, change both; the Volunteer one carries a comment saying so.

Volunteer submissions are handled by `automation/MedLit.gs`: it copies each one
to a Volunteers tab, emails you an alert, and sends the volunteer a
confirmation. That file has its own setup notes at the top.

## The chapter page

`chapter.html` is the second page on the site. It shares `styles.css` with
`index.html` — one stylesheet, one cache buster, so **bump `?v=` in BOTH files
together** whenever the stylesheet changes. Its own rules are section 23.

**Four form links are not live yet.** Each is a `.pending` chip, which is a
`<span>` and not a link, so nobody is sent to a 404. Search `chapter.html` for
`PASTE THE FORM LINK HERE` — there are four, in step order, each with the real
`<a>` sitting commented out beside it:

| # | What | Who fills it in |
|---|---|---|
| 1 | Chapter interest form | Someone starting a chapter, once |
| 2 | Starter kit (a file, not a form) | Downloaded by the chapter lead |
| 3 | Volunteer form chapters share | That chapter's own volunteers |
| 4 | Monthly check-in form | The chapter lead, monthly |

To put one live: delete the `<span class="pending">` and uncomment the `<a>`
above it. Nothing else changes.

Two notes worth keeping:

- Form 3 is **not** the same form as the volunteer one in the section above.
  That one has no chapter field, so submissions through it cannot be credited
  to a chapter. Keep them separate.
- Form 4 should collect the same fields a partner card shows — date, partner,
  total, and the split by language — or a check-in cannot be turned into a
  distribution row without emailing the chapter back.

If the starter kit lands as a file in this repository rather than a Drive
link, put it at `assets/chapter/medlit-chapter-starter-kit.pdf`.

## The other two links that are not live yet

Two more `.pending` chips sit on `index.html`, for the same reason: a button
that goes nowhere costs more trust than a line admitting it does not exist.
Both carry the real `<a>` commented out beside them, so putting one live is
deleting the `<span>` and uncommenting the link.

| Where | What | Search for |
|---|---|---|
| "What's coming up" (`#events`) | Registration for the January 12 panel | `PASTE THE REGISTRATION LINK HERE` |
| Volunteer (`#volunteer`) | Ambassadors sign-up, Jayden's form | `PASTE THE FORM LINK HERE` |

## The events section

`#events` does **not** hide anything by itself. A past date is still a true
thing that happened, but it should not sit at the top looking like the next
one — move an event out once it stops being useful. If the list empties,
comment out the whole section rather than leaving a heading over nothing.

The January 12 entry names a real person, **Dr. Teresa Wagner of UNT Health**.
That name, title and organisation are as MedLit supplied them and have **not**
been checked against the university's own directory: UNT Health Science Center
has moved to `unthealth.edu`, and its people search renders in JavaScript, so
nothing could be read off it. Confirm the spelling and her preferred title
with her before relying on it.

## In the news

`#press` holds one article, as a single card rather than a grid with holes in
it. When a second piece lands, make the `<a class="press__item">` an `<li>`
inside a `<ul class="press__list">`; the card styles carry over.

**The headline is reproduced word for word**, including its length and the
fact that it names one person. That is the outlet's editorial choice, not
ours to tidy. A headline is a quote, like the testimonials.

The article is dated, and it says 948 guides and eight partners — true the day
it ran, not true now. Leave it. A dated article is allowed to be a snapshot;
do not "correct" it to match the counts at the top of the page.

## Who we are

`#team` lists **all four as co-founders**, which is MedLit's own call. The Katy
News article calls Amarechi Okorafor "founder" and the other three
"co-founders". A reader who follows the press link will see the difference, so
it is written down in the markup rather than left looking like a mistake. The
same four names are in the JSON-LD `founder` array — change both together.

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

To preview locally, run `python3 -m http.server` in this folder and open
<http://localhost:8000>. Opening `index.html` straight off disk mostly works,
but the browser blocks the font preload over `file://`.

## Design notes

**The idea.** MedLit's whole argument is that a document should be readable. So
the page is built out of MedLit's own materials rather than out of a house
style:

- **Pharmacy amber, at full strength, as a field.** Not a 4px accent. It is the
  one colour nobody else in this category owns, because it is the colour of the
  bottle in the logo.
- **The numbered callout disc from the printed guide.** A navy circle with a
  white numeral, pointing at something and saying what it means.
- **Every word of language set in Atkinson Hyperlegible Next** — the body copy
  and the 124px headline alike. An organisation whose entire product is
  legibility should not borrow an editorial serif to look serious. The
  personality comes from scale, weight and colour.

The register is deliberate. The two people this page has to convince are an
activity director at a senior community and a library programming lead, both
deciding whether to hand a room full of their people over to students. Loud and
legible reads as confident. It also happens to be the thing MedLit sells.

Five rules hold it together:

1. **Three typefaces, each with one job.** Schibsted Grotesk for every word of
   body copy, DM Sans for every figure and micro-label, Instrument Serif for
   `h1` and `h2` and nothing else. This rule used to read "one typeface,
   Atkinson Hyperlegible Next, everywhere" and then "if a serif shows up here,
   ask what it knows that Atkinson doesn't" — fair question, answered below.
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
| `#F6F5F1` | recessed | the bands under doors, guides and volunteer |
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

**Type.** One family, self-hosted, latin subset, no CDN — about 65 KB, which
matters because this may load on an old phone on library wifi.

- **Schibsted Grotesk** for every word of body copy. A Scandinavian newspaper
  grotesque: open apertures, tall x-height, a single-storey `g` and an `a` that
  stays distinct at 18px. Variable on a 400–900 axis.

- **DM Sans** for every figure and every micro-label — the counts, the
  `.tally__n` and `.where__n` and `.impact__n`, and the two-letter language
  badges at 0.65rem inside their coloured discs. **This is the one not to
  touch.** It is 15 rules and most of them are small; a display face here
  costs legibility exactly where this site cannot afford it.

- **Instrument Serif** for `h1` and `h2`. One weight, 400, both cuts, 30 KB —
  and the headings are set at 400 deliberately, because a single-weight face
  asked for 700 gets a fake bold smeared out of its own outline. Every heading
  it touches renders at 44px or more. `h3` stays DM Sans at 1.2rem: there are
  far more of them and they work as labels.

  The footer's `Contact` is an `h2` by outline and a label by eye, at 1rem, so
  it is explicitly put back to DM Sans. If another small `h2` appears, do the
  same.

  *What does the serif know that a grotesque doesn't?* Nothing about
  legibility — that is why it is kept away from the body copy, the figures and
  the badges. What it carries is register: it says a document was made with
  care, which is the thing MedLit is asking a library programming lead to
  believe. It is spent only where the type is large enough that the claim
  costs nothing to read.

- **Atkinson Hyperlegible Next** is still in `assets/fonts/`, 60 KB of it, and
  **referenced nowhere** — zero mentions in the CSS or the HTML. The Braille
  Institute drew it for readers with low vision, pulling apart the character
  pairs that blur together, and given who the workshops are for it is the
  strongest argument available for a body face. It was the body face once and
  something replaced it. Left in place on purpose, as an open question rather
  than a dead one: either wire it back in for body copy or delete it, but do
  not let it sit there unlabelled a third time.
IBM Plex Mono used to sit beside it for the transcribed documents in the
interactive label and the before/after panel. Both are gone, so it went too.

Three typographic rules that are easy to undo by accident:

**Emphasis is the family's own italic.** Atkinson Next has a real one, which is
another reason not to bring in a serif to get one.

**Monospace is not a label style.** Where a small label is needed it is Atkinson,
letter-spaced, uppercase, at `.78`–`.8rem` — see `.kicker`, `.facts dt`, `.k`.
Monospace on this page means "this is transcribed from a real document", nothing
else.

**The scale is three steps, not a ramp.** `--t1` / `--t2` / `--t3`, and `--t1` is
about six times body. Nothing sits between them, and something on the page is
genuinely large. Add a fourth only if you truly need it, and put it in the token
block rather than inline.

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
leave — **every time, both directions**, not once on first sight. `opacity` and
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
running total on the face of each card, the distributions behind a `<details>`
disclosure. Today that is **948 guides across ten distributions at eight
partners**, and one workshop.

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
2. Make a cover image from its first page, about 620px wide, saved as `.jpg`
   next to the PDF. With no `pdftoppm` on the machine, macOS does it alone:
   `sips -s format png guide.pdf --out cover.png`, then
   `sips -s format jpeg -s formatOptions 85 -Z 1240 cover.png --out guide.jpg`.
3. In `index.html`, find `<!-- ADD NEW GUIDE CARDS HERE -->` and copy the
   `<li class="guide">` block above it.
4. Change the title, the alt text, the description, the `<dd>` facts, the cover
   `src`, and the `href` on every link. Give each link its own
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

## Adding a partner

"Where to find our guides" is a grid of small cards. Clicking one opens a
pop-up with the partner's details; the running counts live at the top of it.

1. Copy one `<li class="partner">` with its `.pcard`, and one matching
   `.pdetail` panel in `.pdetails` below. **They share an `id`** — the card's
   `href="#p-x"` and `data-opens="p-x"` both point at the panel's `id="p-x"`.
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
publishing it.** A panel without a link still reads; a panel with the wrong
link sends someone to a stranger. Abba's House has none for exactly this
reason.

**Logos live in `assets/logos/`**, one PNG per partner, fitted inside 420x140
and used in three places: the card, the pop-up and the ribbon. A partner with
no logo keeps a navy monogram instead — St. Elizabeth Ann Seton sets its name
as type in its own header and has no logo file, so it keeps "SE". Swap the
`<span class="pcard__logo">` for an `<img class="pcard__logo">` the day one
arrives.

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

**These were taken from each partner's own website, not given to us.** Worth
asking each of them whether they are happy to be shown this way, and whether
the file we picked is the one they would choose.

**Descriptions are drafted from public directory listings**, not from the
partners themselves. Confirm them with each organisation — they are the kind
of thing that quietly goes stale.

**Trini Mendenhall's address is the only one checked against its operator's
own site** — Harris County Precinct 3 lists the centre by name, address and
hours. The rest came from third-party directories.

**Three other addresses are published, two are not.** TEAM, Fort Bend Seniors and
MESA Outreach appeared consistently across public directories; the sources for
Cy-Fair Helping Hands disagreed with each other and Abba's House was not found
at all, so those two carry a commented slot instead of a guess. An address is
the one field where being wrong puts a person outside the wrong building.
Confirm all five with the partners when you can — none has been checked against
the organisation's own site.

MESA's sources gave a campus location and a PO box but never a street number,
so both are published as what they are rather than one dressed up as the other.

**Workshops are marked on the distribution they happened at**, with a
`<p class="drop__workshop">` inside that `<li>` — not on the `<li>` itself,
which has to stay bare for `check_numbers.py`. The strip above counts those
markers, so adding a workshop is one line in one place.

**No map.** A pin per partner needs either a paid tile key or an embedded
iframe that ships third-party cookies onto a site that currently has none and
therefore needs no consent banner. Five cards with a city on each do the same
job today. Revisit it past a dozen partners.

The three figures in the stats strip are not typed in twice: the partner count
is the number of cards, the guide total is the sum of every distribution's
headline, and the language count is the number of distinct badge codes across
them.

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

**Two slots**, both marked in `index.html` with a commented-out
`<figure class="shot">` and full instructions:

| Slot | Where | What to shoot |
|---|---|---|
| One | inside `.workshops__grid` | A session happening. A volunteer and a participant, heads down over a real document, hands and paper in frame. |
| Two | inside `.host__grid` | The room. Wide, from the back, mid-session. |

Each of those sections is a two-column grid today. **Uncomment a `.shot` and it
becomes three columns on its own** — the `:has()` rules in section 20 of
`styles.css` do that, so there is nothing to edit. Verified by dropping a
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

## Adding a section

There's an `<!-- ADD NEW SECTIONS HERE -->` marker near the bottom of `<main>`.
Give the section a unique `id`, a heading, and a matching link in the masthead
nav.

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

The `og:` and `canonical` URLs in `index.html` all point at
`https://amarechiokorafor.github.io/MedLit/`. If the site ever moves to its own
domain, those four URLs change with it.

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
