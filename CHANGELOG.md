# Changelog

What changed in each deployed version of DraftSensei. The version lives in
`package.json` and shows in the app header; see *Releasing* in the README for
the steps before each deploy. The What's new page is built from this file.

Rules for every entry (the same as KiraPoket's and MariSolat's):
- One version and one entry per day. The first release of the day bumps the
  version; later releases that day add to that day's entry and keep its
  number. If a later release that day is bigger (a feature after a day of
  fixes), raise that day's number (0.17.1 to 0.18.0) instead of adding a
  second entry.
- Newest first. Two sections: New, then Fixes. New is what players can now
  do or see. Fixes is what works better, reads clearer, looks tidier or was
  taken away. An entry with only Fixes is fine.
- Written for players: what they can now do or see, in plain words. No admin
  or owner-only features, no behind-the-scenes work (models, rebuilds, tests,
  security updates).
- A feature new that day gets one New line in its final form. Its later
  fixes the same day go into that line, never a Fixes line of their own.
- Combine related changes into one line; 1 to 8 lines per entry.
- No em or en dashes.
- A release on a new day with nothing a player can see still bumps the
  version but adds no entry.

## Unreleased

## [0.15.1] - 2026-12-31

### New
- The top build shows each emblem talent with its own picture, like in the game, so it is easy to find when you set it up.

### Fixes
- Item, spell, emblem and talent pictures sit in round frames, like hero pictures, without grey corners.
- When the hero data is busy, the top build keeps showing the last numbers instead of going empty.
- What's new shows the latest changes right away on a slow connection, instead of a blank page while the app loads.

## [0.15.0] - 2026-12-30

### New
- A new look: the gold D logo, frosted glass bars and sheets that stay easy to read over the page, and rounder corners on every card and button. On phones, a bar at the bottom takes you to Draft, Heroes and More with one thumb, and its highlight slides to the tab you tap.
- Tap the round account button at the top for sign in, language, What's new, Give feedback and Buy me a coffee, all in one sheet. Signed in, it shows your Google photo and name. Give feedback and Buy me a coffee open on top of it, and the sheet is still there when you close them.
- What's new has its own page, with every version on a timeline, five to a page, and a More page has How to use, language, and what DraftSensei is: an unofficial fan app with no ads.
- Dori, the new mage from patch 2.2.38: type her in like any hero, with her counters, build and how to play. Patch marks now follow patch 2.2.38a: 43 heroes marked as buffed, nerfed or changed, each with what changed.

### Fixes
- A tidier draft page: My heroes and New draft sit at the top, Draft cleared is a small notice with Undo instead of pushing the page down, and long item names move to the next line as whole words on phones.
- Clearer words: Bahasa Melayu uses what players say in game (pick, ban, build, lane, rank), Show prompt is now Show question, and errors say what went wrong without codes.
- Ask builds make more sense: a mage, marksman or assassin keeps its damage items, with at most one defense item of its own kind (Winter Crown for a mage, not Dominance Ice), never two anti-heal items, one pair of boots with a blessing your lane can buy, and always 6 items, even for a new hero like Dori. Each swapped item names the one or two enemies it is for, and Ult on names an enemy carry, not a tank.
- On the Heroes page, the Win, Ban and Pick titles stay in view as you scroll, and Best with leaves out heroes who only play the same lane. Win rates now show as a green or red number, so an arrow always means the patch: up buffed, down nerfed, sideways changed.

## [0.14.0] - 2026-12-29

### New
- Tap or hover any item, battle spell or emblem in a build to read what it does: its stats and its passive.
- How to play: once you pick your hero, see which skill to level first, the passive, and the laning and teamfight combos with the game's own tip for each. Tap a skill to read it. It also shows inside each hero on the Heroes page.
- Under My team picks, a line says which lanes your team still needs and the best hero for each, like the enemy's line. It replaces Help a teammate choose.

### Fixes
- A cleaner, calmer look: fewer lines and borders, soft raised cards, rounded hero chips and pill-style lane switches, and win rates where the arrow carries the colour and a dash shows a hero about even.
- When the hero data is busy, the page says so and keeps trying instead of showing an empty list. If it gives up, a Try again button appears.
- Ask could suggest two pairs of boots when it swapped in boots for this enemy team. A build now always has one pair: the new boots replace the old ones.

## [0.13.0] - 2026-11-16

### New
- Patch 2.2.23 marks: an up arrow on buffed heroes, a down arrow on nerfed ones and a dot on changed ones, wherever heroes show. Open a hero on the Heroes page to read what changed, in the patch notes' own words.
- "Changed this patch" on the Heroes page shows only the heroes the patch touched.
- For a week after a patch, a short notice says win rates still include games from before it.
- The Heroes page says which patch it is and how long ago the numbers were updated.

## [0.12.0] - 2026-11-10

### New
- Hero portraits in Draft check, next to every hero name.

### Fixes
- While heroes load, grey placeholders hold their place instead of a "Loading..." line or an empty gap, so nothing jumps when they arrive.
- Changing your lane or rank greys out the pick suggestions until the new lane's heroes come, instead of showing the old lane's heroes for a moment.
- On an empty board the heading says "Safe first picks" from the start, so it no longer swaps while the numbers load.

## [0.11.0] - 2026-11-06

### New
- Best lanes this week, on the Heroes page: each lane ranked by its top 3 heroes at your rank, leaving out heroes banned in over a third of games, with your own best lane from My heroes. Tap a lane to see all its heroes.

## [0.10.0] - 2026-11-05

### New
- Enemy's likely picks: under the enemy list, the lanes they still need and up to three heroes they may pick next, from what is most picked at your rank, marked "likely".

### Fixes
- Safe first picks leave out a hero with a counter worse than 4%. If no safe hero is left, the heading says these are the strongest and each has a big counter.
- Lane buttons in I'm playing look the same as the other lane buttons when not selected.
- The version on the Heroes page opens What's new again.

## [0.9.0] - 2026-11-04

### New
- Safe first picks: before anyone has picked, suggestions favour strong heroes without a hard counter and name their worst matchup, for your lane and your teammates' lanes.
- Bahasa Indonesia: the page and the AI's answers, with a phone set to Indonesian starting in it.
- Biggest threats names up to two enemies hardest on your team and which of your heroes each hurts most, and Draft check names the strongest enemy at your rank.
- Heroes page: every hero's win, ban and pick rate at your rank, by lane, with who it beats, who beats it, best teammates and top build. Add a hero to My heroes from there.
- My team warns when a hero is in a lane it does not usually play, and when the AI adjusts a build, each swapped item says which enemy it is for.

### Fixes
- A calmer page: solid gold only for the main action, quieter lane buttons, easier enemy names and bigger buttons on a phone. The how-to steps can be hidden for good, and the ? in the header opens them any time.
- Draft check is grouped into Watch out, You and Team, with no pair repeated. The lane menu shows who is in each lane and swaps two heroes, and New draft can be undone for a few seconds.
- Suggestions come back by themselves after the match data was unavailable, and on a phone the hero list opens above the keyboard, which closes after you choose.

## [0.8.0] - 2026-11-03

### New
- Draft check: once both teams are full, a card shows your lane matchup, team win rates, counters, best pair and damage split, who your hero does best and worst against, and your best partner.
- Hero search forgives typos and knows short names: yss finds Yi Sun-shin, pk finds Popol and Kupa, gunevere finds Guinevere.
- Ban suggestions can be filtered by lane, and move up heroes that counter your My heroes, showing by how much.
- Suggested picks cover every lane the game lists a hero in, show five on a laptop or tablet, show each hero's win rate, and move up a hero that brings what your team is missing. They can also show the best heroes for the other open lanes, to help a teammate choose.
- My build says when the enemy team leans physical or magic and which defense is worth more, and My team warns when there is no tank yet or only one kind of damage.

### Fixes
- Counter numbers were backwards: a hero shown as good into an enemy was really the one that enemy beats. Suggested picks, Ask AI to choose and ban suggestions now use them the right way round.
- Ask AI to choose says what each hero does in this match instead of repeating the numbers, and a hero you type in starts in the first lane the game lists for it.
- An emblem written as "Tank Emblem" shows its icon, the lane warning counts three or more heroes right, and build tips no longer name an enemy under Help first when no teammate is entered.

## [0.6.0] - 2026-11-02

### New
- Ban suggestions: the 5 strongest heroes this week at your rank, by win rate and how often they are already banned. Tap one to ban it.
- Instant picks: the best heroes for your lane, updated as each pick goes in, each with its best counter and teammate, as in "+1.2% win vs Layla, +3.6% with Kaja". Tap one to make it your hero.
- Instant build: as soon as you pick your hero, the build that wins most in ranked games shows with its spell, emblem, talents and all 6 items in buying order.
- My heroes and Hero I picked show each hero's win rate this week at your rank.
- Bahasa Melayu: an EN | BM switch at the top, remembered with your account, and the AI answers in Malay too.
- How to use, in 3 steps, shown on an empty draft, with a tip that it works best on a second screen beside the phone you play on.

### Fixes
- The page follows the game's draft: your lane and rank, then 1 Bans, 2 Picks and 3 Build, with one hero list and one build that Ask AI to choose and Adjust for enemy team update in place, scrolling to what comes next.
- Slow AI answers get 45 seconds, build tips name the right heroes, the Common emblem has its name and icon, item icons come back after the data source is busy, and a newly picked hero always gets a fresh build.

## [0.3.0] - 2026-11-01

### New
- Hero suggestions use real counter and teammate win rates from ranked games, and weigh the enemy in your own lane double.
- Builds start from the Academy's top builds for your hero and lane, with the battle spell, emblem, talents and six items in buying order, each with its icon. Roam and jungle builds name the blessing for the boots.
- Bans and My rank: banned heroes are never suggested, and counters and builds come from players at your rank.
- Hero portraits wherever heroes show, pick counts (4 / 5) on each side, and your chosen hero marked "you" under your team.
- Labelled build tips (Help first, Ult on, Win condition), a version number in the header that opens what's new, and a Minimize button to fold an answer away.

### Fixes
- Picks and build sit on one page, and only items still in the shop are suggested.
- Phone layout: bigger lane chips and buttons, and a full draft fits on about one phone screen.
- The account menu no longer crashes the page, and heroes either team already picked are no longer suggested.
