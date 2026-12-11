# Contributing to RaveLite

RaveLite is a training app for Ravers and Super Heroes. One person built
it for their own training and then opened it up. Contributions are
welcome, and so is forking it, which is what Apache-2.0 is for.

**What to expect.** This is a beta with no support promise. Issues are
read, but replies can be slow, and nothing here has a timeline. A pull
request may be declined if it moves the app away from its purpose.

[docs/architecture.md](docs/architecture.md) explains how the app works.
Read it before changing anything larger than a drill.

## What is most welcome

1. **Drills and packs.** New exercises with a purpose, cues, a dose,
   venues and an attribute mapping. This is pure data and the easiest
   thing to land. See "Adding a drill" below.
2. **Kit coverage.** Substitutions for people without a hang point, a
   yard, a mat or bricks. The app's rule of a pull for every push must
   hold for someone in a studio flat.
3. **Bugs with a repro.** Especially chimes not firing on a particular
   phone maker. Android's background rules differ a lot between makers.
4. **Accessibility and locale.** Units, text scaling, screen-reader
   labels.

## What is likely to be declined

- **Changes to the Today screen's shape.** Today is one page: the chime,
  the elements, water, sets and the day's list. New things go in a sheet
  opened from Today.
- **Accounts, servers, analytics, ads.** The only network use is the
  optional weather lookup, which sends Open-Meteo a location rounded to
  about 10 km, or the town name the person types. That stays the only one.
- **Gamification that punishes.** Streaks that shame, red screens, guilt
  copy. The program adapts to what the person did and does not scold.
- **Equipment the default program assumes.** Packs may require kit. The
  base program needs only bodyweight, a floor and a wall.

## Design principles

- **Training serves dancing, music and presence.** Posture work, fitness
  tests and flow arts are there to make a person a better dancer and
  mover.
- **The five elements organise the work.** Fire is power and
  conditioning, Air is breathing and posture, Earth is the core, legs and
  hips, Water is flow, stretching and drinking water, and Heart covers the
  check-ins. Each drill belongs to one element.
- **Prefer colour, mark and sound to text.** Each element has its own
  colour, mark, chime sound and vibration, so a person can tell what a
  chime asks for before reading it.
- **Keep the app present.** The screen stays on while the app is open,
  and chimes can be answered from the notification. Avoid changes that
  add taps.
- **Buttons use plain verbs.** A chime is answered twenty times a day, so
  its buttons say Done, +5 min and Skip.
- When a change could go either way, choose the one that keeps the app
  feeling like a daily practice rather than a productivity tool.

## Running it

```sh
cd RaveLiteApp
yarn install
yarn android            # a connected device or emulator
yarn web:build          # the web version, into web-build/
```

To try the web version, serve `web-build/` with any static server, for
example `python3 -m http.server 8099 --directory web-build`, and open
http://localhost:8099. [docs/architecture.md](docs/architecture.md#the-web-build)
explains how it differs.

CI may not run on this repo, so run these checks yourself before opening
a pull request:

```sh
npx jest --maxWorkers=2     # the whole suite
npx tsc --noEmit            # no errors
npx eslint <files you touched>
```

On a low-memory machine, run them one at a time.

## Testing

To fix a bug or add a guard:

1. Write the test that should fail, before the fix.
2. Break the code on purpose and check that the test fails for the right
   reason. A test can pass for the wrong reason.
3. Make the fix.
4. Run the checks in [Running it](#running-it), one at a time.
5. Build, install and look at the screen. Some bugs show only there.
6. Commit one change at a time, and say in the message what it found.

Avoid:

- Refactoring in the same change as a fix. If something then breaks, it
  is unclear which part broke it.
- Adding a feature to make a test easier to write. A test that is hard to
  write often points at the problem.
- Chasing full coverage. Most bugs here were where two modules meet, and
  coverage does not measure that.

`store.clearAll()` does not clear the profile cache. In any test that
touches the profile, also call `__resetProfileCache()` from
`src/domain/profile/repository.ts`, or one test's profile leaks into the
next.

## House style

- **Comments say why.** The code says what it does. A comment should
  explain a decision, a constraint or a trap.
- **Tests are named as sentences** describing the behaviour: `it('slides
  an attribute that has been left alone for a fortnight')`.
- **Guards over conventions.** If something must stay true (every drill
  has a pictogram, no sweaty drill lands in a daytime round, the default
  program is unchanged), write the test that fails when it stops being
  true.
- **Domain first.** Rules live in `src/domain`, not in components. A
  screen should read a model and render it.
- **No new explanation patterns.** Anything that needs explaining gets an
  info card (`domain/info`), the same as drills, tracks and attributes.

## Adding a drill

1. Append it to its element's section in
   `src/domain/exercises/library.ts`. Append rather than insert, because
   each element's first drill is the circuit fallback.
2. Give it `purpose` (one short sentence saying what it trains), `dose`,
   `cues` (how, in order), `targets`, `venues` and `approxSeconds`.
3. Map its pictogram in `src/domain/exercises/moves.ts` and what it
   trains in `src/domain/attributes/trains.ts`. Tests fail without both.
4. Keep it doable with the kit it claims. A `house` drill may not need
   height, a run-up or a swinging staff.
5. Run `npx jest src/domain/exercises`. The library guards check ids,
   elements, completeness, equipment words, plan coverage and
   punctuation.

## Adding a pack

Drills grouped the way they are taught are added as **packs**: pure data,
no app code. See [docs/packs.md](docs/packs.md) for the format, the rules
that get a pack rejected, and a working example to copy.

## Commits and pull requests

- One idea per commit. The subject says what changed for the user, in
  plain words. The body says why.
- Say what you ran, for example "jest passes, tsc has no new errors, lint
  is clean".
- If it changes what the app asks of somebody, say so in the PR. People
  use this app every day.

## Safety

Exercise advice reaches real bodies. Anything you add should fail safely.
Name the way out ("knee pain means back out"), start conservatively, and
never assume the reader is already strong. RaveLite is not medical
advice, and neither is your contribution.

## Writing app text

Testers found the app's text too heavy and too clever. Everything a person
reads follows these rules, including screens, setup, notifications, drill
purposes and cues, errors and the store listing:

- Say what it is, what it does, or what to do.
- No irony, jokes, wordplay, metaphors, asides, rhetorical questions or
  speculation.
- One idea per sentence. UI sentences should be around 15 words or fewer.
  A drill `purpose` is one short sentence.
- Do not join two sentences with a semicolon, an em dash or a middle dot.
  Write two sentences, or join them with "and", "then" or "so". A middle
  dot is fine between short facts in a metadata line ("Sunrise 06:12 ·
  rain 40%").
- No "It's not X. It's Y." and no closing one-liners.
- Keep every fact, number and safety instruction, and keep safety lines
  explicit.
- Use neutral nouns that fit everyone ("hang point", "sitting"). Say
  nothing about weight or body shape. Say what a drill trains, and do not
  claim it fixes or protects anything.
- Check every number and claim against the code. Write each fact in one
  place and point to it from the others, so copies cannot drift.

Code comments can explain design at length. Text people read should be
short.

### One name per thing

| Use | Not |
|---|---|
| chime | pulse, call, reminder |
| round (a chime with a short set of moves) | |
| log, log entry, Log a session | Train log, Training Log |
| posture problems | flaws, corrections |
| skills | lessons, paths, curricula |
| attributes (0 to 100); the character has a level | levels, for attributes |
| track (a Daily Sets progression) | a piece of music; call that a song |
| step (one rung of a track, one item of a circuit) | leg, variation |
| Today | the Heart screen |
| Heart (the fifth element; its name follows the mark chosen in Settings) | |
