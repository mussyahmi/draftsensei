# DraftSensei design language

**Read this before any change someone will see.** It says what DraftSensei
should feel like and the rules that follow from that.

Decided 30 December 2026, from a study of 13 winning MOBA and MLBB companion
apps and sites (`~/Desktop/DraftSensei-pesaing/`: GAYA-REKA-PESAING.md,
PERSAMAAN-KATEGORI.md). The study's screenshots are other companies' material:
for study only, never in this repo. Made the same way as MariSolat's and
KiraPoket's DESIGN.md, and checked against both.

### Where things live

| Question | Where |
|---|---|
| Which feel, which rule | this file |
| Which exact value (colour, radius, shadow, glass) | `app/globals.css` (tokens and `@utility` classes) |
| Shared class strings (segmented bars, hero chips, surfaces) | `lib/utils.ts` |
| What changed for players | `CHANGELOG.md` (its rules are at the top of that file) |

This file names tokens, not values, so it never goes out of date with them.
If a number here ever disagrees with the source files, the source files win.

**Where this file and a screen disagree, the screen is wrong.** Where this
file is wrong, change it in the same commit, on purpose, with the owner's
agreement. Never quietly drift.

---

## 1. Goal and genre

**Goal:** look and feel like a winner. Follow what players of MOBA companion
apps already expect, and stand out on one or two things only.

**Genre: quiet data, refined.**
- **Data-led.** Every screen answers one question first, with one clear
  answer and a short why. Numbers are the content.
- **Quiet.** Dark navy, one gold accent, calm flat cards. Nothing shouts,
  because it is read during a 30-second pick countdown.
- **Refined.** A real logo, frosted glass on the things that float, generous
  rounded corners, condensed capital headings. This is what keeps quiet from
  looking like a plain spreadsheet, and what puts it beside the best-rated
  apps (LoL Catalyst, Build For ML, MLBB Hub) rather than the template ones.

**What DraftSensei is not:**
- Not loud esports: no neon, no splash art behind text, no colour blocks
  (MythicIQ, Tracker).
- Not a dense encyclopedia of equal tables (MLBible, Brawl Stats).
- Not a mascot app. The name says sensei; the voice can be a calm coach, the
  pictures stay data.

### Where we stand out (keep these)
1. **Live in the draft.** Built for the pick countdown: type picks as they
   happen, get the answer at once. Not a site to browse between games.
2. **No ads, no paid tier, no sign up needed.** Almost every competitor has
   ads and a Pro tier. Say it out loud where people decide to trust us.
3. **Ranked data for normal players**, at your rank, not pro esports.
4. **Three languages:** English, Bahasa Melayu, Bahasa Indonesia.

### Each screen answers one question first

The answer is the largest, first thing on the screen; everything else
supports it.

| Screen | Its question |
|---|---|
| Draft | Who should I ban or pick right now, and what do I build? |
| Heroes | Who is strong at my rank this week? |
| What's new | What changed since I last came? |
| More | Where is everything else? |

A new screen states its question before it is designed.

### Conventions we follow (don't break)
- Dark theme. Navy surfaces with one gold accent.
- Green for good, red for bad, never by colour alone: a win rate's number is its own sign, a patch change has its arrow.
- Round hero portraits in pill chips; pill filters for lane, rank and role.
- "Updated X ago" and the patch on every data page.
- A square logo mark plus the wordmark at the top left of every page.
- Bottom navigation on phones; a top bar on every size.
- Account is optional: everything works without signing in. The avatar sits
  at the top right.
- Counters, builds, emblem and spell for every hero.

### Conventions still missing (adopt when building in these areas)
1. S, A and B tier badges on the Heroes page.
2. A visible 5 + 5 draft board, ally in blue and enemy in red.
3. Pick rate beside win and ban rate wherever heroes are compared.

---

## 2. Navigation

- **Top bar on every size:** the logo mark and wordmark on the left; on the
  right the ? help button, then the account avatar, nothing else. Desktop
  (lg and up) adds the page links (Draft, Heroes, More) in the middle.
- The top bar is clear at the top of the page and turns to glass once the
  page scrolls under it.
- **Phones: a floating glass bottom bar** with Draft, Heroes and More. Lucide
  icons, the selected tab in gold with a bolder icon and a semibold label.
  The bar lives in the root layout (`components/bottom-bar.tsx`), never in a
  page, so it stays put between pages and its pill slides on a spring, as in
  MariSolat. It is always full
  size and never hides on scroll. Desktop (lg and up) has no bottom bar.
- **The avatar opens the account sheet:** a bottom sheet on phones. It holds who is signed in (or Sign in with Google),
  language, What's new, Give feedback, Buy me a coffee, and Sign out last.
  Buy me a coffee opens a centred dialog, as in MariSolat: on phones one
  code at a time (DuitNow first) with arrows and dots, big enough for another
  phone to scan; on wide screens both side by side. Never a sheet on a sheet:
  a dialog opened from the account sheet gets its own veil, so the sheet stays
  whole but dimmed behind it.
  On a wide screen the same sheet is a centred dialog. Signed in, it shows
  the Google photo (over the first letter while it loads), name and email.
  Give feedback opens a short dialog first (Open feedback board, Cancel).
- **More** is a page with the same rows plus How to use and About (the
  unofficial fan app line, no ads, the data sources).
- Language lives in the account sheet and More, not in the top bar.
- Page and tab changes are instant: no fade, slide or push.

---

## 3. Colour

Values live in `app/globals.css`; this section gives the rules.

- **Gold (`--primary`) is the only accent.** It marks the one main action,
  the selected tab, the logo and the highlighted word of a headline. Not
  decoration.
- **Two team colours, fixed:** ally blue (`--ally`) and enemy red
  (`--enemy`). Your side is always blue and theirs always red, on every
  screen.
- **Win rates:** the number itself is green above even, red below, and grey
  about even, with no arrow: arrows are kept for patch marks, and a win
  arrow beside a nerf arrow read as two different verdicts (review
  2026-12-30). Where the colour would be noise (a highlighted row), the
  number stays grey.
- **Patch marks keep their meaning:** up arrow buffed, down arrow nerfed,
  sideways arrow changed. Arrows mean the patch, nothing else.
- **The gold dot means one thing:** the AI's doing, a hero it added or an
  item it swapped for this enemy team, with "AI chose" or a label to say so.
- **Red (`--destructive`) is rare:** delete, errors, and below-even numbers.
- **Colour never works alone.** A team colour comes with the side's name, a
  win rate with its number above or below 50%, a status with a word or icon, so it reads
  for colour-blind players and in bright sunlight.
- **Large areas stay neutral:** navy cards on a deeper navy page. Strong
  colour goes on icons, small accents and number text, never a big block.
- **Cards are always lighter than the page**, so they look raised. Their edge
  is faint, never a bright white outline.
- **No grey text on a coloured background.** On a tinted or gold surface use
  a shade of that colour (or the dark text on solid gold).
- No hard-coded colours in components; use the tokens.

---

## 4. Type

| Role | Font | Where |
|---|---|---|
| Interface | Barlow (`--font-sans`) | All body text, labels, numbers in lists |
| Display | Barlow Condensed (`--font-display`), capitals with a little letter spacing | Headings, section labels, tabs, buttons, lane and rank pills, the wordmark |

- **Numbers use tabular figures** where they line up or change (win rates,
  counts, timers), so digits don't jump.
- **Hierarchy comes from weight and colour before size.** Three text colours
  (foreground, muted, faint) and two weights (normal, semibold) do most of
  the work; a bigger size comes last.
- **Sizes come from the Tailwind scale only**, no one-off pixel sizes:
  text-xs 12, text-sm 14, text-base 16 (body on phones), text-lg 18,
  text-xl 20, text-2xl 24 for page titles. 11 only for tab-bar labels and
  tiny tags. Nothing smaller than 11.
- **Two-tone headline** (white with one gold word) only for a page's title
  and the wordmark. Never in body text.
- Capitals only in the display font. Body text is sentence case.

---

## 5. Spacing and layout

- 4 px grid. Common steps: 8, 12, 16, 20, 24.
- Phone side margins 16 px. Content is one column on phones and a centred
  column (max about 3xl) on wide screens.
- Card padding 20 px, 16 px for dense lists.
- 16 px between cards, 24 px between sections.
- **A card is a group.** One idea per card; if something isn't a group it
  doesn't need a card.
- **Prefer space or a background change over a border.**
- **Nothing jumps while loading.** Placeholders hold the exact size of what
  will come.

### Touch and actions
- Touch targets at least 44 px under touch (`min-h-11`), 40 px only for
  dense chip rows on desktop.
- **One main action per screen** (solid gold). Everything else is secondary
  (outline or soft fill) or tertiary (plain text).
- Delete is secondary until its confirm step, where it becomes the solid red
  main button.

---

## 6. Shape

| Element | Radius | Token |
|---|---|---|
| Card | 24 px | `rounded-card` |
| Coloured highlight panels and centred dialogs | 28 px | `rounded-panel` |
| Bottom sheet top corners | 32 px | `rounded-sheet` |
| Inner tiles, list rows, form inputs | 16 px | `rounded-field` |
| Buttons, chips, hero chips, tabs, segmented controls, search fields | full pill | `rounded-full` |
| Icon chips in menu rows, item, spell and emblem icons | 12 px squircle | `rounded-xl` |
| The logo mark | its own squircle | `components/logo.tsx` |

No sharp corners anywhere, and never mix square and rounded on one screen.
Portraits are circles.

---

## 7. Depth and glass

- **Depth comes from where a thing sits, never from looks.** A card in the
  page is flat with a faint edge and a soft shadow (`surface`). Something
  floating gets glass. Never add a stronger shadow just to make something
  stand out.
- **Glass is for things that float over content only:** the top bar once
  scrolled, the bottom bar, sheets, pop-overs, tooltips and toasts. Use the
  `glass` utilities in `app/globals.css`. Bars are about 95% opaque: at 80% the hero portraits and ban chips scrolling under them showed through and fought the labels. Anything
  that holds reading is near solid so the page behind never competes: sheets
  and dialogs 97%, tips and pick lists 100% (the glass edge and shadow stay), and become solid when the browser can't blur or the
  player asks for less transparency.
- **Never put glass on a card in the page.**
- **Pop-ups on phones are bottom sheets** with a drag handle; on wide
  screens they are centred dialogs. A short yes/no confirm is a centred
  dialog on every size.
- The dim behind a sheet or dialog is a light blur, not a black wall.

---

## 8. Brand and imagery

- **The logo:** a gold mark in a rounded square plus the DRAFTSENSEI
  wordmark (DRAFT in white, SENSEI in gold). The mark alone is the favicon
  and the home-screen icon, and must read at 16 px. One SVG component
  (`components/logo.tsx`) draws it everywhere, including the generated icons.
- Imagery is the game's own: hero portraits, item, spell and emblem icons
  from the official data. No splash art behind text, no stock pictures, no
  mascot drawings.
- Icons: Lucide, outline; the selected bottom-bar tab is drawn bolder. Pick one
  glyph per meaning and reuse it.

---

## 9. Motion

- Calm and short: 150 to 200 ms for taps and toggles, 300 ms for sheets.
  Ease out when entering, ease in when leaving.
- **No entrance animations.** Content is simply there when a page opens;
  nothing fades, slides or staggers in. Motion only answers something the
  player did.
- Numbers appear; they don't count up or roll.
- No bounce, confetti or bursts.
- Respect reduced motion.

---

## 10. Voice

**Like a calm coach beside you in the draft.** Short, plain, confident,
never hype.

- **Three languages, always:** every string has English, Bahasa Melayu and
  Bahasa Indonesia, each written naturally (`lib/i18n.ts`). Hero, item,
  spell and lane names stay as the game writes them.
- **Players' words, not textbook words.** Malay and Indonesian keep the game
  terms players say: pick, ban, build, lane, rank, counter, buff, nerf
  ("di-ban", "build-nya"), never Pilihan, Sekatan, Binaan, Lorong or Pangkat.
  The rest of the sentence is standard, not slang. No AI words either:
  "question", not "prompt".
- **Short.** One line where one line will do. Lead with the answer (the
  hero, the item), then the why.
- **Say why with numbers**, not adjectives: "+2.4% vs Xavier", not "great
  counter".
- **No hype.** No "#1", "Dominate", "Never lose". An exclamation mark only for
  a real moment, never in instructions or warnings.
- **Errors say what happened and what to do next:** "Hero data is busy.
  Trying again." Never "An error occurred."
- **Honest about what we are:** an unofficial fan app, not affiliated with
  Moonton. No ads, no sign up needed. Said in More and About, not on every
  screen.
- **No em or en dashes** in any visible text. Use a comma, a full stop or a
  colon.
- No emoji in the wording. A designed mark such as ✓ or ⋯ is fine.
- App name: **DraftSensei**, one word, capital D and S.

---

## 11. Patterns

### Buttons

| Role | Look | How many |
|---|---|---|
| Main | Solid gold, dark text | One per screen or sheet |
| Secondary | Soft fill or outline | Any |
| Tertiary | Plain text | Any |
| Delete, in a list or sheet | Red text | One |
| Delete, inside its own confirm | Solid red | One |

### Menu rows (account sheet and More)
A tinted 12 px icon chip, the label, then a chevron, at least 44 px tall,
grouped in one soft-filled rounded block. Sign out is an outline pill below
the group, never a row inside it.

### Confirm dialogs
- Confirm only what can't be undone. Undoable actions happen at once with an
  Undo toast for a few seconds (as New draft does).
- The title names the thing ("Clear the draft?"), never "Are you sure?".
- The body says what changes, then what doesn't.

### Empty and busy states
- Every list that can be empty says why and what to do next.
- Busy data says so and keeps trying; if it gives up, a Try again button.

---

## 12. Checklist for every visible change

- [ ] The screen answers its one question first.
- [ ] Quiet data: one gold accent, colour only with meaning, never alone.
- [ ] Tokens and utilities only: no hard-coded colours, one-off sizes or radii.
- [ ] Shapes from section 6; glass only on things that float.
- [ ] Works at 360 px phone width with 44 px touch targets, and on desktop.
- [ ] Nothing jumps while loading.
- [ ] Every string in EN, BM and ID, short, no em or en dashes.
- [ ] One main action; buttons, rows and confirms follow section 11.
- [ ] Our four ways of standing out are still intact.
- [ ] Screenshotted and audited against the `refactoring-ui` skill.
- [ ] Reviewed with `/unslop-anything review` (the changed screen); fix what it finds or note why not.
- [ ] If it breaks a rule here, this file changed first, with agreement.

- **Short notices are toasts** (sonner, `components/ui/sonner.tsx`), as in
  MariSolat and KiraPoket: glass, top centre, with one action such as Undo.
  Never a box pushed into the page.
