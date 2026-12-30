# Changelog

What changed in each deployed version of DraftSensei. The version lives in
`package.json` and shows in the app header; see *Releasing* in the README for
the steps before each deploy. The What's new page is built from this file.

Rules for every entry (the same as MariSolat's and KiraPoket's):
- One entry per day. A later release on the same day adds to that day's
  entry and takes its version number; it never starts a second entry.
- Newest first. Added, then Changed, then Fixed, then Removed.
- Written for players: what they can now do or see, in plain words. No admin
  or owner-only features, no behind-the-scenes work (models, rebuilds, tests).
- A feature new that day gets one Added line in its final form. Its later
  fixes the same day go into that line, never a Fixed line of their own.
- Group related changes into one line; 1 to 10 lines per section.
- No em or en dashes.
- A release with nothing a player can see still bumps the version but adds
  no line.

## Unreleased

## [0.16.2] - 2026-12-30

### Added
- A new look: the gold D logo, frosted glass bars and sheets, and rounder corners on every card and button.
- On phones, a bar at the bottom takes you to Draft, Heroes and More with one thumb, and stays put while its highlight slides to the tab you tap. On a computer the same links sit in the top bar.
- Tap the round account button at the top for sign in, language, What's new, Give feedback and Buy me a coffee, all in one sheet. Signed in, it shows your Google photo and name.
- What's new has its own page, with every version on a timeline, newest first.
- A More page with How to use, language, and what DraftSensei is: an unofficial fan app with no ads.
- Give feedback opens a short note, then takes you to our feedback board for ideas and bugs. Buy me a coffee shows the DuitNow and Buy Me a Coffee codes, one at a time on phones.
- Dori, the new mage from patch 2.2.38: type her in like any hero, with her counters, build and how to play. She starts in the mid lane.

### Changed
- My heroes and New draft sit at the top of the draft page, and Draft cleared shows as a small notice at the top with Undo instead of pushing the page down.
- Bahasa Melayu now uses the words players say in game: pick, ban, build, lane and rank.
- Show prompt is now Show question, and error messages say what went wrong without codes.
- Patch marks now follow patch 2.2.38a (with the Season 43 patch 2.2.38 before it): 43 heroes marked as buffed, nerfed or changed, each with what changed.
- Best with on the Heroes page leaves out heroes who only play the same lane, since the two are seldom on one team.
- Security update to the libraries the site uses.

### Fixed
- Long item names no longer break mid-word or with a hyphen on phones. Build items sit in two rows of three on small screens, and whole words move to the next line.
- Ask no longer fills a mage, marksman or assassin build with tank items. It keeps their damage items, with at most one defense item besides boots, and that one has their own stats (Winter Crown for a mage, not Dominance Ice). It never suggests two anti-heal items either, since they don't stack.
- Ask no longer suggests jungle boots for a hero outside the jungle, or roam boots for a hero who isn't roaming.
- Ask could show only 5 items for a new hero like Dori. The empty slot is now filled from her other ranked builds.

## [0.14.0] - 2026-12-29

### Added
- Tap or hover any item, battle spell or emblem in a build to read what it does: its stats and its passive.
- How to play: once you pick your hero, see which skill to level first, the passive, and the laning and teamfight combos with the game's own tip for each. Tap a skill to read it. It also shows inside each hero on the Heroes page.
- Under My team picks, a line says which lanes your team still needs and the best hero for each, like the enemy's line.

### Changed
- A cleaner, more modern look: fewer lines and borders, soft raised cards, rounded hero chips and pill-style lane switches.
- Win rates read calmer: the arrow carries the colour, and a dash shows when a hero is about even.
- When the hero data is busy, the page says so and keeps trying instead of showing an empty list. If it gives up, a Try again button appears.
- Security update to the site's framework.

### Fixed
- Ask could suggest two pairs of boots when it swapped in boots for this enemy team. A build now always has one pair: the new boots replace the old ones.

### Removed
- Help a teammate choose, replaced by the team needs line.

## [0.13.0] - 2026-11-16

### Added
- Patch 2.2.23 marks: an up arrow on buffed heroes, a down arrow on nerfed ones and a dot on changed ones, wherever heroes show. Open a hero on the Heroes page to read what changed, in the patch notes' own words.
- "Changed this patch" on the Heroes page shows only the heroes the patch touched.
- For a week after a patch, a short notice says win rates still include games from before it.
- The Heroes page says which patch it is and how long ago the numbers were updated.

## [0.12.0] - 2026-11-10

### Added
- Hero portraits in Draft check, next to every hero name.

### Changed
- While heroes load, grey placeholders hold their place instead of a "Loading..." line or an empty gap: the hero list, Best lanes, a hero's details, your pick suggestions and Help a teammate choose. Nothing jumps when they arrive.
- Changing your lane or rank greys out the pick suggestions until the new lane's heroes come, instead of showing the old lane's heroes for a moment.
- On an empty board the heading says "Safe first picks" from the start, so it no longer swaps while the numbers load.

## [0.11.0] - 2026-11-06

### Added
- Best lanes this week, on the Heroes page: each lane ranked by its top 3 heroes at your rank, leaving out heroes banned in over a third of games, with your own best lane from My heroes. Tap a lane to see all its heroes.

## [0.10.0] - 2026-11-05

### Added
- Enemy's likely picks: under the enemy list, the lanes they still need and up to three heroes they may pick next, from what is most picked at your rank. Suggestions lean slightly away from heroes those picks would counter, and the chip says so, marked "likely".

### Changed
- Safe first picks leave out a hero with a counter worse than 4%. If no safe hero is left, the heading says these are the strongest and each has a big counter.
- Lane buttons in I'm playing look the same as the other lane buttons when not selected.

### Fixed
- The version on the Heroes page opens What's new again.

## [0.9.0] - 2026-11-04

### Added
- Safe first picks: before anyone has picked, suggestions favour strong heroes without a hard counter and name their worst matchup, for your lane and your teammates' lanes.
- Bahasa Indonesia: the page and the AI's answers, with a phone set to Indonesian starting in it.
- Draft check names the strongest enemy, the one winning most at your rank.
- Biggest threats: names up to two enemies hardest on your team, and which of your heroes each hurts most, during picks and in Draft check.
- My team warns when a hero is in a lane it does not usually play.
- When the AI adjusts a build, each swapped item says which enemy it is for.
- Heroes page: every hero's win, ban and pick rate at your rank, by lane, with who it beats, who beats it, best teammates and top build. Add a hero to My heroes from there.

### Changed
- The how-to steps can be hidden for good, and the ? in the header opens them on any page, mid-draft too.
- The lane menu shows who is in each lane, and choosing a taken lane swaps the two heroes.
- Calmer page: solid gold is kept for the main action, lane buttons stay quiet until a lane looks wrong, enemy names are easier to read, and buttons are easier to tap on a phone.
- New draft can be undone for a few seconds.
- Draft check is grouped into Watch out, You and Team, with no pair repeated. Laptops see the groups side by side; phones tuck Team behind a tap.
- Hero suggestions show before anyone has picked, ranked by win rate at your rank, for whoever picks first.

### Fixed
- Suggestions come back by themselves after the match data has been unavailable for a while.
- On a phone, the hero list opens above the box when the keyboard would cover it.
- On a phone, the keyboard closes after you choose a hero.

## [0.8.0] - 2026-11-03

### Added
- Draft check: once both teams are full, a card shows your lane matchup, team win rates, counters, best pair and damage split, who your hero does best and worst against, and your best partner when the best pair on your team is someone else.
- Picks can show the best heroes for the other open lanes, to help a teammate choose. Tap one to add it to your team.
- Ban suggestions can be filtered by lane.
- Hero search forgives typos and knows short names: yss finds Yi Sun-shin, pk finds Popol and Kupa, gunevere finds Guinevere.
- With heroes in My heroes for your lane, ban suggestions move up what counters them and show by how much.
- Suggested picks include heroes in every lane the game lists them, so Selena shows up for MID as well as ROAM.
- My build says when the enemy team leans physical or magic, and which defense is worth more. Adjust for enemy team uses the same count.
- With three or four heroes on your team, My team warns if there is no tank yet or only one kind of damage.
- Suggested picks move up a hero that brings what your team is missing, and say so when that sets it apart from the others shown.

### Changed
- Hero suggestions show five on a laptop or tablet. Phones keep three.
- Every hero suggestion shows its win rate, so the order explains itself.
- Ask AI to choose says what each hero does in this match instead of repeating the numbers.
- A hero you type in starts in the first lane the game lists for it, so Selena starts in MID. Tap the lane to change it.

### Fixed
- Counter numbers were backwards: a hero shown as good into an enemy was really the one that enemy beats. Suggested picks, Ask AI to choose and ban suggestions now use them the right way round.
- An emblem the AI writes as "Tank Emblem" shows its icon.
- The lane warning no longer says two heroes when there are three or more.
- Build tips no longer name an enemy under Help first when no teammate has been entered yet.

## [0.6.0] - 2026-11-02

### Added
- Ban suggestions: the 5 strongest heroes this week at your rank, by win rate and how often they are already banned. Tap one to ban it. It shows instantly and does not use the daily asks.
- Instant picks: the best heroes for your lane, updated as each pick goes in, each with how much more often it wins against the enemy it counters best and the teammate it does best with, as in "+1.2% win vs Layla, +3.6% with Kaja". Tap one to make it your hero. They sit above the team lists, so new picks never push them out of sight.
- Instant build: as soon as you pick your hero, the build that wins most in ranked games shows with its spell, emblem, talents and all 6 items in buying order, boots included. It shows only when that build is played in at least 5% of games, so a lucky rare build never does.
- My heroes shows each hero's win rate this week at your rank, while you type and beside the heroes you added, with a Clear button on each lane with two or more heroes. Hero I picked shows the same win rate.
- Bahasa Melayu: an EN | BM switch at the top, remembered and kept with your account. A phone set to Malay starts in Malay, and the AI answers in Malay too. Hero, item and lane names stay as the game writes them.
- How to use, in 3 steps, shown on an empty draft and gone once you start, with what DraftSensei is for in one line and a tip that it works best on a second screen beside the phone you play on.

### Changed
- The page follows the game's draft: your lane and rank first, then 1 Bans, 2 Picks and 3 Build. Once all 10 bans are in, they fold to one row.
- Suggested picks start from each hero's win rate at your rank, then add its counters and combos, so a hero already winning more ranks above a weaker one with slightly bigger counters.
- One hero list, not two: Ask AI to choose puts the AI's 3 picks in place of the instant ones, as the same tappable chips with the AI's reason, and marks any hero the AI added.
- One build on screen, not two: Adjust for enemy team turns the ranked build into one fitted to this match, in the same place, with the swapped items marked. Heroes with no ranked build still use Suggest build, which waits until you have picked your hero and says so.
- The page scrolls to what comes next: to your build after you tap a suggested hero, up to the hero chips when the AI has chosen, and to the whole build when the AI has adjusted it.
- On a phone, ban suggestions are shorter so two fit on a line, and the keyboard no longer pops up when the page opens.
- Show prompt is a small ⋯ button, and the asks counter only shows once the day's shared asks run low.
- The lane menu closes once you choose, and names lanes as the chips do.

### Fixed
- When the AI is slow, suggestions wait up to 45 seconds for an answer instead of giving up after 15.
- Build tips name a teammate under Help first, and an enemy under Ult on.
- The Common emblem is called Common, with its icon, instead of "All".
- Builds get their item icons back after the data source has been busy, instead of going without them for hours.
- The rank dropdown uses the app's own arrow.
- A newly picked hero always gets a fresh build, never an old saved one.
- The ✕ is back on your own row under team picks, to clear your hero.

## [0.3.0] - 2026-11-01

### Added
- Hero suggestions use real counter and teammate win rates from ranked games, and weigh the enemy in your own lane double, since that is who you fight most.
- Builds start from the Academy's top builds for your hero and lane, and name the battle spell, the emblem and its talents and six items in buying order, each with its icon from the official MLBB Academy data. Roam and jungle builds name the blessing for the boots.
- The three tips after a build are labelled: Help first, Ult on, Win condition.
- Bans (optional): type them in and suggestions never include a banned hero.
- My rank, set once: counters and builds come from players at your rank instead of all ranks mixed.
- Hero portraits on picks, suggestions, the hero search list, your chosen hero and your hero pool.
- Pick counts (4 / 5) on each side; the search box hides once a side is full.
- Your chosen hero shows under your team's picks, marked "you".
- A version number in the header; click it to see what's new.
- A Minimize button to fold an answer away.

### Changed
- Picks and build are on one page, each with its own ask button.
- Only items still in the shop are suggested, so removed items stop showing up.
- Phone layout: bigger lane chips and buttons, and a full draft fits on about one phone screen. Each pick shows only its lane; tap it to pick another.

### Fixed
- The account menu no longer crashes the page when opened.
- Heroes either team already picked are no longer suggested, even from your hero pool.

## [0.1.0] - 2026-10-31

### Added
- Google sign-in to sync the draft and hero pool between devices.
- Answers render as bold names and bullets, and an answer that stalls is dropped instead of hanging the draft.
