# How RaveLite works

RaveLite is a training app "For Ravers and Super Heroes". It chimes
through the day and asks for something small each time: a round of short
sets, a glass of water, a stretch or a breath. The person answers on the
chime card or the notification, and the app logs what was done. It is an
Android app in React Native with a small Kotlin module. It has no account
and no server. The only network use is the weather forecast, once a place
is set.

Paths below are relative to `RaveLiteApp/src` unless they start with
`android/` or `scripts/` (both under `RaveLiteApp/`). Tests are in a
`__tests__` folder beside the code they test.

## The source tree

| Folder | What it holds |
|---|---|
| `domain/` | Every rule in the app, as plain TypeScript with no React. Mostly pure functions with tests. |
| `domain/ambient/` | The chime runtime: pulse queue, schedulers, backup chimes, My day, pause, foreground service, night mode, Keep chimes working checks. |
| `domain/program/` | Daily Sets: tracks, progression, the adaptive ramp, rounds, the focus wheel, morning blocks, day shapes. |
| `domain/reminders/` | The plan (Chime times), the default plan, drill picks for plan chimes, Notifee notifications. |
| `domain/journal/` | The append-only journal. |
| `domain/activity/` | One read model over everything done: points, par, streaks, active minutes, corrections, practice. |
| `domain/training/` | The log (entries typed in by hand), run grades, the session timer. |
| `domain/profile/` | Places and kit, modes, packs, archetypes, block programs, setup, posture problems, rest days. |
| `domain/exercises/` | The drill library, curricula, moves, the drill scorer, safety and sweat rules. |
| `domain/standards/`, `domain/run/` | Goals and the run program. |
| `domain/attributes/` | The 15 attributes and the character level. |
| `domain/conditions/` | Place, sun times, forecast, and how drills change with the weather. |
| `domain/info/` | Info cards. |
| `domain/data/`, `domain/demo/`, `domain/diagnostics/` | Export and restore, demo mode, the error log and status report. |
| `domain/packs/`, `domain/settings/`, `domain/today/`, `domain/circuit/` | Pack checks, units and other settings, Today's day list rows, circuits. |
| `screens/` | Today and its sheets (`heart/`), the element page (`element/`), setup (`setup/`). |
| `components/` | Shared views: the parts of Today (`today/`), icons, the info card, the screen pulse layers (`alive/`), the Chime times editor (`plan/`). |
| `shell/` | `ElementShell`, the root view. |
| `hooks/` | `useTodayModel` (everything Today shows), screen pulse hooks, layout breakpoints. |
| `storage/` | The key-value store, keys, persistence and migrations. |
| `native/` | The JavaScript side of the `RaveLiteDevice` module. |
| `theme/`, `lib/` | Colours, names and type. The screen pulse clock and text scaling. |
| `boot/` | The task that starts chimes after a reboot or an update. |
| `web/` | Stand-ins used only by the web build: Notifee, Back, keeping the screen on. See [The web build](#the-web-build). |

`android/app/src/main/java/com/raveliteapp/` holds `MainActivity.kt`, the
boot receiver (`boot/`) and the `RaveLiteDevice` module (`device/`). The
module plays chime sounds on the alarm stream, reads the ringer and Do Not
Disturb state, sets window brightness, reads coarse location and the
phone's country, runs the export and restore file pickers, shares and
copies, and restarts the app. [releasing.md](releasing.md) covers
`scripts/`.

## Navigation

Today is the home screen and is always mounted (`shell/ElementShell.tsx`).
There is no tab bar. Tapping an element in Today's balance strip opens its
page over Today, and Back returns to Today where it was left. The links at
the bottom of Today are Settings, + Log, Session and Practice. Each element
has one scrolling page. Anything used less often opens in a full-screen
sheet.

The elements are Fire, Air, Heart, Earth and Water. Heart is the fifth
element's default name. Its name and mark follow Settings › The app ›
Theme, and its id is always `heart`.

## Today

`screens/heart/TodayPanel.tsx`, fed by `hooks/useTodayModel.ts`. Top to
bottom:

1. The conditions line, once a place is set: the next sunrise or sunset,
   the temperature, rain chance and bug estimate. It opens the Weather
   sheet.
2. Warnings: data could not be saved, or notifications are off. Then the
   tutorial coach for a new install, a mode chip while a mode is on, and
   the session clock while the session timer runs.
3. The **chime card** (`components/today/ChimeCard.tsx`). While a chime
   sounds: each move of the round with its own − and +, the partner, any
   glass of water, the answer window draining, and Done, +5 and Skip.
   Skip opens a row with Skip and It hurts, which starts hurt mode for a
   chosen part of the body. Otherwise the card shows the next chime with
   +5 min and Skip it, or the pause with Resume now. A chime the weather
   changed says why. The ⓘ opens its info card.
4. The **balance strip**: today's points for each element with a bar
   toward par, and a dot for each of the last seven days (solid at par,
   faint for something).
5. Drink: glasses today against the day's target, with +1.
6. The Daily Sets meters, which open the Daily Sets sheet.
7. The header (day streak, Harmony, minutes of movement) and the **day
   list**: one row for each record from every source, and each chime as
   active, upcoming, skipped or missed. Missed and skipped rows are dimmed.
   A log entry opens for edit. A missed or skipped chime opens Log it,
   which records the chime at its own time with its pulse id
   (`domain/ambient/lateDone.ts`), so a round still counts toward Daily
   Sets. With two or more missed chimes the header offers Catch up, which
   logs each ticked chime at its own time.
8. Links: + Log, Session, Practice and Settings.

Notification permission is asked when Today first opens after setup
(`screens/__tests__/HeartScreen.test.tsx`).

## Sheets

A sheet is a full-screen React Native `Modal`, and only one window is open
at a time. A `Modal` opened over another `Modal` stops receiving Android's
Back once touched. So a view opened from a sheet (Goals and the character
sheet inside Daily Sets) replaces the sheet's content, and a small dialog
in a sheet (a number pad, a target) is drawn over the content by
`components/SheetLayer.tsx` and takes Back through `components/BackStack.tsx`.
`shell/__tests__/everyDoor.test.tsx` opens every door and fails if two
windows are open at once.

- Settings (`screens/heart/SettingsSheet.tsx`). Today I'm… (modes)
  first, then four pages:
  - You: places and kit (`KitPanel`), posture problems (`FlawsPanel`).
  - The day: My day, pause, Weather and place, Chime times, the lunch
    and dinner checks, day shape (`ShapePanel`), chime volumes and the
    silent-mode setting (`ChimesPanel`), Keep chimes working
    (`StayAlivePanel`).
  - The program: block programs, archetype, packs.
  - The app: clock format, screen pulse (`AlivePanel`), theme, your data.

  It also offers setup again, and Erase everything and start again, which
  takes two taps.
- Daily Sets (`screens/heart/DailySetsSheet.tsx`): each track's
  rounds, + set, max tests, level up, track on or off, why each track asks
  for its sets, today's focus and morning block, and the week ahead.
- Weather (`screens/heart/WeatherSheet.tsx`): the place, sun times,
  the next 12 hours and the weather settings.
- Log (`components/training/TrainingLogSheet.tsx`): the log. Log a
  session or a test, edit an entry, and manage custom kinds.
- Session and Practice (`components/today/`).
- Library (`components/element/LibrarySheet.tsx`): an element's focus
  areas, which steer its drill card, and its whole drill list.

## Element pages

`screens/element/ElementPage.tsx`, top to bottom:

1. A header: back, the element's mark and name, today's points against
   par, this week's points, the element's streak, the best result of the
   last 30 days (a run shows its 3-mile grade from
   `domain/training/grading.ts`), and + Log.
2. The drill card (`components/element/DrillCard.tsx`): a drill to try now.
   Done logs it, and a Daily Sets track's current step counts as a set.
   Swap offers the next best. Library opens the rest.
3. On Water: the flow prop, dance and dance combat paths.
4. The day ribbon: the last 14 days as bars of points over a par line. A
   tap picks a day, and the day label opens a calendar.
5. That day's log from every source.

A log entry of a custom kind with no element shows on every element page
and counts once, for the element `trainElement` gives it
(`domain/activity/elementDay.ts`).

## Chimes

A **chime** is one moment the app asks for something. In code it is a
`Pulse` (`domain/ambient/types.ts`).

### Where chimes come from

- The **plan scheduler** (`domain/ambient/planScheduler.ts`) turns the plan
  into chimes for the next 24 hours. The **plan** (Settings › The day ›
  Chime times) is a list of windows, shown as groups. Each window has
  slots, shown as chimes, that say which element chimes how often. A slot
  can name its drill (`exerciseId`), ask for a tag (`requiredTags`) or chime the
  morning block (`block: 'morning'`). Otherwise the scorer in
  `domain/exercises/scoring.ts` picks the drill, seeded per chime so the
  preview and the chime agree. Ids are `plan:<windowId>:<slotIndex>:<ts>`.
- The **Daily Sets scheduler** (`domain/ambient/setScheduler.ts`)
  prescribes today's sets, groups them into rounds and spreads them across
  My day. Ids are `sets:<day>:round:<n>`.

Both run every minute and when the plan, program or My day changes. Both
skip any pulse id the journal shows as fired or skipped (`handledPulseIds`
in `domain/journal/journal.ts`), so a restart never rings a chime twice.

The default plan (`domain/reminders/defaultPlan.ts`) is set from My day's
start and end:

- Water every 2 hours, from 30 minutes after the start to an hour before
  the end. Each water chime also asks for a 20-second eye break (Air).
- Morning intent (Heart), 5 minutes after the start.
- Morning session, 45 minutes to 2 hours after the start: a chime every 25
  minutes, each a piece of the day's morning block.
- Evening review (Heart), 15 minutes before the end.
- Lunch check and Dinner check, off by default.

A saved plan is replaced only by a migration, by "Delete my chime times and
use the default ones" in Chime times, or by moving My day while the plan
is still the old day's default.

### Rounds

A **round** (`domain/program/rounds.ts`) is one chime asking for a few
different moves back to back, then a short **partner** drill from another
element.

- A full day has 9 rounds (`TARGET_ROUNDS`). A round holds at most 6 moves
  (`MAX_MOVES_PER_ROUND`) and never repeats a track, so as the weeks build
  a round grows a move and the day keeps its number of chimes.
- Moves run in a fixed order so elements alternate and stillness comes
  last. Row, pull and hang go in separate rounds when there is room.
- Rounds are spaced evenly across My day, at least 8 minutes apart and 4
  minutes clear of plan chimes (`domain/program/schedule.ts`). They stop
  90 minutes before My day ends. A My day that crosses midnight is split
  into its two calendar days.
- Sets done ahead of time trim later rounds. Sets from a round that went
  unanswered roll into later rounds, one set per track per round at most.
  What does not fit is let go. Sets from a skipped round, or a round that
  never sounded, do not roll forward.
- The partner goes to the element with the lightest day among those not in
  the round: points from today's plan chimes, less how far the element
  averaged under par in the last seven days, plus partners already placed.
  This is worked out once a day, so partners hold all day.
- A plan water chime within 20 minutes of a round becomes that round's
  glass, and the plan scheduler and backups skip it.

A full day comes to about 20 chimes.
`domain/ambient/__tests__/chimeBudget.test.ts` keeps a default week 1 and
week 3 Monday at 24 or fewer.

### The chime lifecycle

`domain/ambient/pulseQueue.ts` is a pure reducer: each operation returns
the new queue and the journal entries to write.
`domain/ambient/pulseRuntime.ts` holds the queue, ticks it every second,
writes the entries, posts the notification when a chime goes active, and
lets screens subscribe.

States:

- `queued`: scheduled, not yet due.
- `active`: sounding, with an 8-minute answer window
  (`DEFAULT_ACTIVE_WINDOW_MS`).
- `resolved`: Done, Skip, or ignored when the window ran out.
- `suppressed`: due outside My day, during a pause, or more than 30 minutes
  ago (`STALE_AFTER_MS`). It never sounds.
- `cancelled`: the plan no longer produces it. Nothing is written.

Rules:

- At most one chime is active. A chime due while another is active waits,
  then gets its full window.
- A chime goes from `queued` to `suppressed` without passing `active`.
- Only a person marks a chime done. The one automatic change is `active` to
  ignored when the window runs out.
- +5 moves the chime 5 minutes later with a fresh window. Each chime takes
  one +5 (`SNOOZE_CAP`).
- A chime more than 30 minutes late is suppressed with the reason
  `app-closed`, so a restarted app does not ring a string of old chimes
  (`domain/ambient/__tests__/heartbeat.test.ts`).

| Event | Journal entry |
|---|---|
| Goes active | `reminder.fired` |
| Done | `completion` with `pulseId` and `respondedAfterMs` |
| Skip, or Skip it ahead of time | `reminder.skipped` |
| +5 | `reminder.snoozed` |
| Window runs out | `reminder.ignored` |
| Not rung | `reminder.suppressed` (`outside-active-hours`, `manual-pause` or `app-closed`) |

Buttons on a notification (`domain/ambient/notificationActions.ts`) go
through the runtime when it holds the chime as active. Otherwise the
answer is written straight to the journal so the round still counts, and
+5 asks Android to show the chime again in 5 minutes.

### Sound and vibration

- Each element has a sound (`android/app/src/main/res/raw/cue_<element>.wav`)
  and a vibration pattern (`VIBRATION_PATTERNS` in
  `domain/reminders/scheduler.ts`).
- Each element has a sounding channel, `elem.<id>.v3`, and a quiet one,
  `elem.<id>.quiet.v1` (`domain/reminders/notifeeScheduler.ts`). Android
  does not let an app change a channel, so a change bumps the version
  suffix and the old channel is deleted.
- `chooseCueRoute` (`domain/ambient/cueVolume.ts`) picks a route:
  - `alarm`: the app plays the sound on the alarm stream and posts on the
    quiet channel. If playback fails, it posts on the sounding channel.
  - `channel`: the person follows silent mode and Do Not Disturb (the
    default), and the phone is on silent, on vibrate or in Do Not Disturb.
    The app posts on the sounding channel and Android mutes it.
  - `silent`: the element's volume is off. Quiet channel.
- Volume is a master level (default 75) times a level per element (default
  100), and it follows the phone's alarm volume.

## My day

**My day** (`domain/ambient/activeHours.ts`, key `ambient.activeHours`) is
one window: a start, an end and a mask of weekdays. The default is 05:00
to 21:00 every day. It decides when chimes may sound, the span rounds are
spread across, and when the screen goes to night mode.

- The window may cross midnight. The mask is checked against the day the
  window starts. A weekday switched off is a rest day.
- `pagingAllowedAt` returns why a chime may not sound now
  (`outside-active-hours` or `manual-pause`), or `null`.
  `pagingAllowedAtPure` answers for any time without touching storage, for
  planning backups.
- Saving My day lays out the rounds again, plans the backups again and
  checks the service and screen at once.

A **pause** (`domain/ambient/pause.ts`) lasts 30 minutes, 2 hours, or until
My day next starts. It is one stored time, `ambient.manualPauseUntil`.

Outside My day and during a pause, a chime that comes due is written as
`reminder.suppressed`. Sets in rounds that never sounded go into
`program.excused` and are not held against that day.

## Keeping chimes working

Android closes background apps. These parts keep chimes sounding:

- `MainActivity.kt` keeps the screen on while RaveLite is in
  front. Outside My day the screen goes to night mode
  (`domain/ambient/screenPolicy.ts`): brightness 0.02, a dark veil, and
  the screen pulse stopped. A tap wakes it for 2 minutes, and the veil
  takes that tap. `screenPolicy` is the only code that sets brightness.
- **The foreground service** (`domain/ambient/foregroundService.ts`) runs
  at all hours and keeps the JavaScript runtime alive in the background.
  `ambientLifecycle.ts` checks it every minute and restarts it if a start
  failed.
- **Backup chimes** (`backupPlanner.ts`, `backupScheduler.ts`). For every
  chime due in the next 14 hours (up to 40), Android holds an exact-alarm
  notification 90 seconds after the chime is due, with the same pulse id
  and buttons. The runtime cancels the backup when the chime comes due, so
  with the app alive there is one chime, and with it killed the backup
  sounds 90 seconds late. A force-stop cancels the alarms but leaves
  Notifee's record of them, so each new process rebuilds the backups once
  (`domain/ambient/__tests__/backups.test.ts`).
- After a reboot or an update, `BootReceiver.kt` runs `boot/bootTask.ts`
  with no screen. It loads storage, runs migrations, and starts the
  runtime, schedulers, backups, weather and service. It starts nothing
  before setup or when storage cannot be read. On a phone with a PIN or
  pattern, Android sends the boot broadcast only after it is first
  entered.
- The heartbeat (`heartbeat.ts`) is written about once a minute. A
  silence of 10 minutes or more is recorded as a gap. A chime due in a gap
  counts as sounded if it had a backup. Otherwise it shows as never
  sounded and its sets are let go.
- **Keep chimes working** (Settings › The day, `StayAlivePanel.tsx`, checks
  in `healthChecks.ts`): notifications, exact alarms, battery restrictions
  and alarm volume, each with a button to the system screen that fixes it.
  A check that cannot be read shows as unknown. Phone makers add gates no
  app can read, such as autostart lists. Once a gap is recorded,
  `keepAlive.ts` names the steps for that maker, and the person ticks them
  off.

## The screen pulse

Settings › The app › Screen pulse (`AlivePanel.tsx`): Faint (the default),
Bright or Off. The stored ids are `whisper`, `glow` and `still`.

- One clock (`lib/aliveClock.ts`) drives all motion with native-driver
  Animated values, so no JavaScript runs per frame. It breathes 10 times a
  minute, or 24 while a chime is active.
- `lib/aliveMath.ts` holds the budgets: Faint 2% to 5% opacity, Bright 4%
  to 9%, Off none. A chime washes the screen in its element's colour at
  up to 14%.
- Android's Remove animations, night mode and a pause turn motion off,
  leaving a faint wash on a chime.
- The layers are in `components/alive/`. The clock also takes beats and
  tempo (`aliveDriver`) for a future beat recognizer.

## Records

`domain/activity/activity.ts` merges three sources into one list, and
every count reads it:

- **The journal** (`domain/journal/`): append-only, one key per entry
  (`journal.<YYYY-MM-DD>.<id>`), written only by `append()`.
- **The log** (`domain/training/repository.ts`): entries typed in by
  hand, one array at `training.entries`. They can be edited, so they are
  never copied into the journal.
- **Max tests**: a `program.test` journal entry. The new max also goes into
  the program state.

Journal kinds that are written: `completion`, `reminder.fired`,
`reminder.skipped`, `reminder.snoozed`, `reminder.ignored`,
`reminder.suppressed`, `program.test` and `entry.voided`. The type also
declares `reminder.dismissed`, `journal.absence`, `music.event`,
`session.start` and `session.end`, which nothing writes.

A round's `completion` carries `moves` (`trackId` and `amount`),
`partnerExerciseId`, `partnerSec`, and `water` when a glass rode along. A
practice carries `amount`, `amountUnit` and `durationSec`. In the activity
list a round becomes one item for each move, the partner and the glass,
each counted toward its own element.

## Corrections

`domain/activity/corrections.ts`, `components/UndoBar.tsx`.

- Every completion logged while the app is open shows an undo bar for 8
  seconds.
- A logged row opens a sheet with Remove, and the undo bar then offers to
  put it back. Max tests cannot be removed, because that would not undo
  the new set size.
- Taking something back appends `entry.voided` in the entry's own day.
  `entriesForDay` skips voided entries, so every count, streak and
  scheduler agrees at once, and a round's sets return. Putting it back
  appends a fresh copy at the original time.

## Points

`domain/activity/par.ts`.

| Thing done | Points |
|---|---|
| A glass of water, an eye break | 1 |
| A set, a partner, a short drill | 2 |
| A check-in | 3 |
| A max test | 5 |
| A longer drill, a run or a timed session | 1 a minute, up to 30 |

- **Par** is the points each element aims for: 20 for a full day
  (`DAILY_PAR`), less for a shorter day shape. Points past par count half
  toward the day's score, up to twice par.
- A **Harmony** day is a day where all five elements reach par.
- A partner, a glass and an eye break count toward their own elements.
  Every chimed glass brings an eye break for Air. Today's +1 does not.

## Daily Sets

**Daily Sets** (`domain/program/`) spreads many small sets through the day.

- A **track** is one progression, such as Push, Pull, Squat, Posture,
  Breath, Mobility or Stillness (`tracks.ts`). It has an element, a unit
  and a ladder of **steps**, easiest first. A step can name a stand-in for
  a room that cannot do it, such as a towel row in a doorway where there
  is no bar. The program state stores each step by position, so add new
  steps at the end of a ladder.
- Packs turn tracks on (Martial basics adds Kick range, Yoga and tai chi
  adds Tai chi), and archetypes turn tracks off.
- **Set size** is about half the tested max (`progression.ts`), and only a
  max test raises it. When it reaches a step's `graduateAt`, the next step
  opens.
- Blocks are 4 weeks. Week 4 is a deload at about 60%.
- Today's step (`currentRung`) is the stored step, its stand-in, or the
  highest step below it that the person's places allow. A track with no
  doable step is skipped.

## Adaptive ramp

`domain/program/adapt.ts`. Once a day each track reviews its training days
in the week before, comparing what got done with what each day asked
(`program.days`):

- 85% or more: one more set a day, up to the track's most.
- 60% to 85%: hold.
- Under 60%: one set fewer, never below two.

A review needs three training days, and the sets change at most once a
week. A **break**, three training days in a row with nothing done, brings
the track back to 80% of its sets, and it climbs back a set every three
good days. Deload weeks hold. While a mode is on the review holds, checked
before the break check, and rest days are left out of the days a review
reads. The thresholds are shares, so they hold for every day shape.

## Focus wheel

`domain/program/week.ts`. Six attributes are the **daily core**, trained by
every day's rounds: Strength, Toughness, Breath, Awareness, Focus and
Resolve. The other nine rotate as the day's **focus**, each twice a week:

| Day | Focus | Morning block |
|---|---|---|
| Sun | Recovery, Agility | Yoga and a long walk |
| Mon | Power, Mobility, Presence | Kicks and flips |
| Tue | Speed, Dexterity, Balance | Strides and staff |
| Wed | Stamina, Recovery | Easy run |
| Thu | Agility, Mobility, Presence | Dance basics |
| Fri | Power, Dexterity, Balance | Strikes, blocks and stances |
| Sat | Stamina, Speed | The week's test |

- Sweaty drills go only in the morning block. Daily Sets steps and partners
  stay dry (`domain/exercises/sweat.ts`, guarded by
  `domain/program/__tests__/week.test.ts`), and the scorer ranks sweaty
  drills low after 08:00.
- A focus day adds a set to its dry track (Mobility, Stillness or Breath)
  and ends every second round with a dry focus partner.
- With the Military tests pack, Saturday rotates through the Air Force
  test, the Marine PFT, the Marine combat fitness test, and max tests in
  the deload week. Without it, Saturday is strides and an easy run.
- Drills tagged `Test` are never picked at random or as a weather swap.
- The morning session chimes the block piece by piece (`morning.ts`). On a
  run day the run program's run takes a piece's place. A piece that needs
  a pack the person lacks is replaced from `STAND_INS`. A first piece that
  is a jump, kick, sprint or strike asks for a warm-up.

## How much day there is

`domain/program/density.ts`. A **day shape** sets the rounds, and the rest
follows.

| Shape | Rounds | Par |
|---|---|---|
| At a desk | 9 | 20 |
| In an office | 6 | 15 |
| On your feet | 4 | 10 |
| Only some days | 2 | 10 |

A custom shape has 1 to 9 rounds.

- Density is rounds divided by 9. `scaleSets` scales each track's sets by
  it, keeping at least one set per track, so no track or element drops out.
- Density is applied in `setsFor` when the day is prescribed. The stored
  sets are not scaled, so a month of short days loses nothing
  (`domain/program/__tests__/densityRamp.test.ts`).
- The focus set is not scaled.
- Par is the full par times density, rounded to 5, and at least `MIN_PAR`
  (10), because one set per track already asks for about a third of a full
  day.
- Screens read par from `dailyPar()` in `domain/profile/repository.ts`.
- An install that was never asked is `'desk'`.
  `domain/profile/__tests__/golden.test.ts` checks that it keeps the same
  Monday, rounds and mornings.

## Goals

`screens/heart/Goals.tsx`, rules in `domain/standards/`. Goals opens inside
Daily Sets.

- Push-ups: today's target is what today's sets add up to. The
  long-term goal comes from the archetype (50, 100 or 200), unless set by
  hand, and is 200 with neither (`loadPushupGoal`). `domain/program/ramp.ts`
  estimates when the sets reach it.
- Fitness tests, with the Military tests pack only: the Air Force,
  Space Force and Marine tests and MARSOC's marks. Grades run evenly along
  each test's chart for ages 35 to 40, from D− at the passing minimum to A+
  at the maximum. The default target is a B+ on every test. Grades use
  unofficial copies of the service score charts. See
  [military-tests.md](military-tests.md).
- Element goals for Air, Heart, Earth and Water use RaveLite's own
  marks.
- Projected dates (`domain/standards/projection.ts`): a straight line
  through the last four months of tests. It needs two tests a week apart,
  and gives no date for a falling trend or one more than three years out.
- Active minutes (`domain/activity/active.ts`): sessions, runs and
  movement count. Water, breathing, stillness and check-ins do not.
- Readiness (`domain/standards/readiness.ts`): an archetype can carry
  marks to hold, each tested within a number of days. Goals says whether
  they are met.

The run program (`domain/run/plan.ts`) takes a 3-mile time from the best
run of a mile or more in the last four months (Riegel's formula), sets
paces from it, and steps a minute at a time toward 20:54, then 19:00 and
18:00. Tuesday is repeats or tempo, Wednesday an easy run, Saturday a test.
The run drills belong to the Running pack.

## Packs and archetypes

Four things shape what the program asks for: places and kit decide what
is possible, the day shape sets how much, a mode overrides both for
a while, and packs decide which curricula exist.

### Packs

A **pack** (`domain/profile/packs.ts`) is a curriculum: drills grouped the
way they are taught, and any tracks they turn on. Examples are Dance,
Martial basics, Flow arts, Running and Military tests.

- A drill in no pack is always available. The base program (push, pull,
  squat, plank, hinge, breath, posture, stillness, mobility) belongs to
  everyone. `domain/profile/__tests__/packs.test.ts` checks that turning
  every pack off still leaves a whole program.
- The Practice curriculum is built from the packs (`SKILL_GROUPS`), so
  there is no second list to update.
- `canDo` checks `Facts.packs`, so every drill picker respects packs. With
  none stored, every pack is on.
- [packs.md](packs.md) explains how to write one, and
  `domain/packs/validate.ts` checks it.

### Archetypes

An **archetype** (`domain/profile/archetypes.ts`) bundles packs, a day
shape, tracks to turn off and a push-up goal. Examples are the Raver, the
Monk, the Operator and the Parent.

- `applyArchetype` (`domain/profile/setup.ts`) writes the same fields the
  Settings panels write, so every change shows in Settings and can be
  edited there.
- `tracksOff` lists tracks to remove, so a new track appears in every
  archetype by default.
- In Settings it takes two taps, with a preview on the first. In setup it
  takes one.
- `setup.ts` is the only module that imports both the profile and the
  program, which avoids an import cycle.

Two archetypes are block programs (`domain/profile/blocks.ts`), read from
dates. The Comeback ramps in over 4 weeks at 50%, 60%, 75% and 90%, on the
easiest steps, with no max tests. The Festival Six builds to an event date:
a 7-day taper at 60%, 3 days in festival mode, then a rest day.

### Setup

`screens/setup/SetupFlow.tsx`. A welcome card and a safety card, then the
archetype, places and kit, My day, day shape, starting point and packs.

- Every question is a panel Settings also uses, so there is one UI to keep
  in step.
- A line under each card shows the chimes, tracks, drills and par the
  answers produce (`domain/profile/preview.ts`).
- Opening setup writes gentle defaults (`beginSetup`): no packs, a 6-round
  day and a beginner's numbers. Skip, Back or a killed app leave the person
  there.
- `needsSetup()` shows setup only when setup was never finished, no profile
  is stored and nothing was ever logged. Each guard has its own test in
  `screens/setup/__tests__/SetupFlow.test.tsx`.

### Starting point

`domain/profile/starting.ts` scales each track's `defaultMax`: new (×0.5),
coming back (×1) or training already (×1.5). Someone new starts every
ladder on its first step. `chooseStarting` rewrites the numbers while
nothing has been logged, and refuses after
(`domain/profile/__tests__/starting.test.ts`).

### The tutorial

Start at the end of setup fires a real chime for chin tucks, and
`TutorialCoach` names Done, +5 and Skip. Answering ends it.
`needsTutorial()` checks whether the person has logged or answered
anything, never `hasAnyHistory()`, because the tutorial's own chime writes
`reminder.fired` (`screens/heart/__tests__/TodayPanel.test.tsx`).

## Places and kit

`domain/profile/kit.ts`. A person has **places** (a room, a yard, the
streets), each with kit and **limits**, and carries some things between
them (a band, a rope, a staff). A drill is possible if any place allows
it.

- Limits only remove drills: a low ceiling, neighbours below, people
  around, not much room, no shoes.
- Quiet noise keeps loud drills out of indoor places.
- `canDo` is the one check every drill picker uses. It also applies packs
  and any injury. `loadFacts()` returns the facts under the current mode,
  and `baseFacts()` without it.
- The barest room (`DEFAULT_FACTS`) has a floor, a wall, a doorway and a
  table, which carry the stand-ins for a bar and a hang.

## Modes

`domain/profile/mode.ts`. A **mode** is a temporary override. One runs at a
time.

| Mode | What it does | Ends |
|---|---|---|
| Away from home | Only a floor, a wall and what is carried. Quiet drills, nothing outdoors. About two thirds of the volume. | After 7 days |
| Hurt somewhere | Drops drills that load the chosen part of the body. | When ended by hand |
| At a festival | A third of the volume. | After 3 days |
| Taking the day off | No Daily Sets. Water and the evening review still chime. | End of today |

- `activeMode(mode, now)` returns nothing once `expiresAt` has passed, so no
  timer has to fire. Modes end at the end of a day.
- An injury is stored apart (`Profile.injured`), so a day off can run on top
  of it.
- `loadFacts()` applies the mode, so callers get it through `canDo` without
  knowing about modes.
- Every mode pauses the ramp.
- Days under a mode or injury, or with My day off, go into the rest-day log
  (`domain/profile/restDays.ts`). The ramp, the streak and attribute decay
  read it, so a rest day keeps the streak.
- `domain/profile/__tests__/mode.test.ts` covers these rules.

## Weather

`domain/conditions/`, off until a place is set.

- Place (`location.ts`): a typed town or a one-time coarse location,
  stored rounded to about 10 km. The app sends Open-Meteo that location, or
  the typed town name, to get the forecast. Nothing else leaves the phone.
- Sun (`sun.ts`): sun times worked out on the phone.
- Forecast (`weather.ts`): 48 hours hourly and 10 days of past rain,
  fetched when over 3 hours old, checked every 15 minutes and when the app
  comes to the front.
- Conditions (`conditions.ts`): dark before civil dawn and after civil
  dusk, rain at 50% or falling, storm with thunder, heat caution at a
  feels-like 32 °C and danger at 39 °C, cold at 0 °C, and a bug estimate
  that Buggy today overrides.
- What changes (`adapt.ts`). Only yard drills change. Runs, walks,
  carries and staff never go inside. Jumps and kicks go inside unless every
  indoor place has a low ceiling. With no places recorded, indoors is
  treated as low and tight.
  - Storm, ice, dangerous heat, or rain: move inside, or swap for an
    indoor drill of the same element. The person can choose to run or
    train in the rain. Thunder always moves everything inside.
  - Dark: a run waits for first light, unless Run in the dark is on.
  - Bugs: static work moves inside.
- A changed chime carries a note, shown on the card, the notification and
  the day list. A new forecast re-queues a waiting chime and keeps its +5.
- Hot days (`heatWater.ts`) add a water chime in each hot hour.

### Drink target

8 glasses (`WATER_TARGET`). Heat adds up to 2 in the caution band or 4 in
danger. With air conditioning on (the default), it adds one glass for each
20 minutes outdoors, up to that limit. Outdoor minutes come from the log
(`domain/activity/active.ts`).

## Info cards

`domain/info/`, `components/info/InfoSheet.tsx`.

- `infoFor(ref)` returns one card shape for a drill, track, attribute,
  log metric or test event: what it is, how, how much, where, what it
  trains, and links.
- `roundCard` lists a round's moves, partner and glass, each linked.
  `partsOf` does the same for a chime still to come.
- Links run both ways: drill to track, track to its ladder.
  `measures.ts` says how to measure each metric and links it to its test.
- The card keeps its own history (`useInfoStack`), so Back walks back out.
- `InfoSheet` is a `Modal` used only on Today. Other sheets show
  `InfoCardView` in place of their content.

## Attributes

`domain/attributes/`. 15 **attributes**, five elements by three
modalities. An attribute goes from 0 to 100.

| Element | Cardinal | Fixed | Mutable |
|---|---|---|---|
| Fire | Power | Stamina | Speed |
| Air | Awareness | Breath | Agility |
| Heart | Resolve | Focus | Presence |
| Earth | Strength | Toughness | Balance |
| Water | Dexterity | Mobility | Recovery |

- Each thing done gives its points as XP to one attribute, or two with the
  second taking half (`trains.ts`).
- The next level costs `8 × 100 / (100 − level)` XP (`levels.ts`).
- Focus above 50 multiplies all XP, up to ×1.25.
- Practice stops at 85. Past that only a test raises the level.
- Left alone for 14 days, an attribute loses a level every 7 days, never
  below its tested level. Deload weeks and rest days are not idle.
- Finished days are rolled into `attributes.state`. Today is added live.
- The **character level** counts all XP. Level n to n + 1 costs 500 × n.

The character sheet (`screens/heart/CharacterSheet.tsx`) opens inside
Daily Sets. Its grid shows from character level 2, or after 7 days with
something logged (`daysTrained`).

**Posture problems** (`domain/profile/flaws.ts`): Screen Shoulders, Tipped
Pelvis and Gripped Belly (`UCS`, `APT`, `Hourglass`). Each tags the drills
that train for it and counts recent sessions of that work. They change no
numbers. See [perks-traits-flaws.md](perks-traits-flaws.md).

## Practice

`components/today/PracticeSheet.tsx`, `domain/activity/practice.ts`. See
[practice.md](practice.md).

- A skill opens a counter in the same sheet. It counts in the drill's own
  unit (reps, 8-counts or seconds), the clock starts on the first count,
  and the minutes earn the points.
- It is logged as an ordinary `completion`, so everything else reads it.
- Flow props, dance and dance combat are paths in three tiers
  (`domain/exercises/disciplines.ts`). Each move can be played at five
  **intensities** (`domain/program/charts.ts`). Every tier and intensity
  can be picked at any time. Logging a move at an intensity marks it
  cleared there (`practice.clears`), and clears are only added. A move with
  a tier never chimes.
- Circuits are in `domain/circuit/`.

## Drills

`domain/exercises/library.ts`. A drill has an id (`<element>.<name>`), a
name, a purpose, a dose, cues, venues, tags (`targets`), a length and the
body parts it loads. CONTRIBUTING.md › Adding a drill has the rules.

- `domain/exercises/__tests__/writing.test.ts` fails on a semicolon, an em
  dash or a middle dot in drill text, a purpose longer than one sentence,
  or two drills with the same name.
- `safety.ts` moves safety cues to the front wherever cues are cut short.
- `scoring.ts` ranks drills as a sum of small scorers, the same every time
  for a given seed. `shown.ts` sinks drills shown recently for about a
  week, and swapped ones further.

## Your data

`domain/data/backup.ts`, `screens/heart/DataPanel.tsx`.

- Export writes every stored key with its type to a file the person
  picks, stamped with the format, schema version and time. `stats.cache.`
  and `ambient.session.` keys are left out. Share sends the same file
  to another app.
- Restore replaces everything, because merging two logs would invent
  days. It refuses a newer format or schema and a file with no data. It
  finishes only once the disk holds the backup and has been read back, and
  puts the old data back if that fails. An older export's schema is kept,
  so migrations run at the next start.
- Restore and Erase everything and start again take two taps, wait for
  writes to land (`flushPersistence`), then restart the app.
- Files go through the system picker, so no storage permission is needed.
  A picker that never returns is answered as cancelled in `onHostResume`,
  and the panel keeps no in-flight flag
  (`screens/heart/__tests__/DataPanel.test.tsx`).
- The status report (`domain/diagnostics/report.ts`) copies in one tap for
  a bug report.

**Demo mode** (`domain/demo/`, link `ravelite://demo/on`) swaps in an
in-memory store with persistence off, so the real data is never written.
`scripts/screenshots.py` uses it. `domain/diagnostics/` keeps the last 50
errors, and a copy of any stored value that would not parse under
`quarantine.<key>`.

## Storage

`storage/`. One key-value store (`store`) with synchronous reads.

- Reads come from an in-memory map. At start, `hydratePersistence()` loads
  every `ravelite.v1.` key from AsyncStorage before anything renders.
- Writes change the map and are written through to AsyncStorage in order
  (`persistence.ts`). Failed writes are counted. If the saved data cannot
  be read at start, writing is turned off, so a read failure never
  overwrites real data.
- Keys are kept sorted, so a prefix scan is a binary search.

| Key | Holds |
|---|---|
| `journal.<day>.<id>` | One journal entry. |
| `training.entries`, `training.metrics` | The log and its kinds. |
| `program.state` | Each track's step, max and sets. |
| `program.days`, `program.excused`, `program.rest` | What each day asked, sets that never sounded, rest days. |
| `plan.current` | The plan. |
| `profile.state` | Places, kit, posture problems, archetype, packs, day shape, mode, injury, setup stamps. |
| `ambient.*` | My day, pause, volumes. `ambient.session.*` (heartbeat, gaps, backups) is not exported. |
| `attributes.state`, `weather.*`, `standards.*`, `practice.*`, `settings.*` | Attributes, weather, goal targets, Practice progress, other settings. |
| `stats.cache.*` | Caches. Not exported. |

The schema version is `CURRENT_SCHEMA_VERSION` in `src/storage/keys.ts`,
and the comment above it says what each version changed.
`runMigrations()` (`storage/migrations.ts`) runs at start, before any
scheduler, one version at a time. Migrations only go forward, must be safe
to run twice, and change only untouched defaults. To add one, write the
step, raise `CURRENT_SCHEMA_VERSION`, describe it above that constant, and
add a case to `storage/__tests__/migrations.test.ts`.

## Units

`domain/settings/units.ts`.

- The app guesses metric or imperial from the phone's country. Only the
  US, Liberia and Myanmar are imperial.
- The guess runs once, only for an install with no history
  (`domain/settings/__tests__/units.test.ts`).
- Temperature has its own °F switch in Weather.
- Test distances do not convert. Height is stored in inches.

## Text scaling

`lib/textScaling.ts`. Text follows Android's font size up to
`MAX_FONT_SCALE` (1.35), set once through `Text.defaultProps`. Above that,
the conditions line, the Daily Sets meters and the bottom links fold on a
720 dp screen. Android's display zoom serves anyone who needs more.

## Heart's mark and colour

`theme/heartVariants.ts`. A mark (Core, Heart by default, Æther, Star or
Starcom, stored as `commander`) and a colour that stays clear of the other
elements' red, yellow, green and blue. The app redraws once when the
picker closes. Every element mark is an SVG on one 24-unit grid
(`components/icons/elementMarks.ts`). `theme/__tests__/elements.test.ts`
fails if code reads a field an element does not have.

## Move icons

A **move** is what the person is doing, one level below the element: a
push, a row, a hang, a glass of water (`domain/exercises/moves.ts`). Every
drill, track and built-in log kind has one, with a pictogram in
`components/icons/moveGlyphs.json`. Notifications use it as the status-bar
icon, so run `node scripts/gen-move-drawables.js` after editing that file.
`domain/exercises/__tests__/moves.test.ts` fails if anything lacks a move,
a pictogram or a drawable.

## The web build

The same app also runs in a browser, for iPhones, iPads and computers. It
is published at <https://ravelite-app.web.app> by
`scripts/deploy-web.sh`, which builds it and uploads it to Firebase
Hosting. Hosting holds static files only. Nothing a person logs is sent
to it.

- **How it builds.** `yarn web:build` runs webpack (`webpack.config.js`)
  with react-native-web, starting from `index.web.js`. The output goes to
  `web-build/`, which git ignores. `web/index.html` is the page,
  `web/public/` holds the manifest, the service worker and the icons, and
  the chime sounds are copied from `android/app/src/main/res/raw/`.
- **What it swaps.** A file ending in `.web.ts` replaces its neighbour in
  this build only. Metro and Jest never read those files.
  `native/raveLiteDevice.web.ts` plays chime sounds with Web Audio,
  downloads exports, restores from a file picker, copies with the
  clipboard API and reads the browser's location, rounded to about 10 km.
  `web/notifee.ts` stands in for Notifee and does nothing.
  `web/BackHandler.js` makes the Escape key act as Back.
  `web/keepAwake.ts` keeps the screen on with the Screen Wake Lock API.
- **What differs on screen.** `Platform.OS === 'web'` hides the
  notifications banners and the silent-mode switch, changes two lines of
  the welcome card, and replaces Keep chimes working with advice for a
  browser. Everything else is the same code as the Android app.
- **Limits.** A web page cannot run in the background or schedule its own
  notifications, so chimes sound only while the page is open on screen.
  There are no notification buttons and no vibration on iPhone. Data is
  kept in the browser's storage, which a browser can clear, so export
  matters more here.
- **Installing it.** `web/index.html` shows a short prompt once per
  device: in Safari on iPhone it explains Add to Home Screen, and in an
  Android browser it points to the Android app. The service worker lets
  the installed app open without a connection.

## Other docs

| Doc | What it is |
|---|---|
| [guide.md](guide.md) | The user guide. |
| [tour.md](tour.md) | A short look at the app in screenshots. |
| [kit.md](kit.md) | Design notes on places, kit and limits. |
| [packs.md](packs.md) | How to write a pack. [example-pack.json](example-pack.json) is one to copy. |
| [practice.md](practice.md) | The Practice model: paths, tiers and intensities. |
| [military-tests.md](military-tests.md) | The service fitness tests, and how far the app can train for each. |
| [perks-traits-flaws.md](perks-traits-flaws.md) | Why posture problems exist and why nothing on the character sheet changes a number. |
| [devices.md](devices.md) | The phones and Android versions the app has to handle. |
| [f-droid.md](f-droid.md) | What an F-Droid submission needs. |
| [releasing.md](releasing.md) | Building, signing and publishing a release. |
| [next.md](next.md) | Open work. |
