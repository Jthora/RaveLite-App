# Changelog

What changed in each release, newest first. Each entry gives the version,
the Android build number (`versionCode`, the number a phone compares) and
the release date. The GitHub release for each version has the download
links.

## Web version, 11 Dec 2026

- RaveLite now also runs in a browser, for iPhones, iPads and computers:
  https://ravelite-app.web.app. On iPhone, add it to the Home Screen from
  Safari's Share menu.
- It chimes only while it is open on screen, and it has no notifications.
  The Android app is unchanged.

## 1.5 (build 9), 11 Dec 2026

- Plainer text throughout the app: setup, Today, notifications, Settings,
  info cards and every drill.
- Chimes and notifications read as short sentences.
- One name for each thing: the log, posture problems, skills, Chime
  times, Keep chimes working, Screen pulse.
- Each fitness test has one set of instructions, the same on its card and
  in the log.
- The default water and meal chimes are now called Water, Lunch check and
  Dinner check. Existing plans are renamed if you had not changed them.
- Drills done for the length of a song now count time in Practice.

## 1.4 (build 8), 18 Oct 2026

- Five new drills for the waist muscles: a stomach vacuum, Ribs Down, a
  towel rollout, a Pallof press and a side plank reach-through.
- The Pallof press needs a band and something to tie it to, so it only
  appears if you have both. The others need a mat at most.

## 1.3.1 (build 7), 17 Oct 2026

- Sunscreen, a sleep time, screens down before bed and a protein check
  moved out of the Face and skin pack. Everyone gets them now.
- The Face and skin pack keeps the face drainage and puffy-morning drills.
  It is on by default for the Raver, the Flow Artist, the Super Hero, the
  Festival Six and the Archangel Knight. Anyone else can turn it on.

## 1.3 (build 6), 17 Oct 2026

- A new pack, Face and skin: drainage strokes for the face and neck, a
  jaw release, gua sha, a scalp massage and a cold rinse. Most of these
  work for a few hours, and the app says so. Sunscreen and enough protein
  are in it too.
- Four drills for water retention. Day-to-day changes in waist size are
  mostly water, so the waist measurement now asks you to compare the
  two-week trend.

## 1.2 (build 5), 8 Oct 2026

- Twenty-nine new drills: footwork and agility, three kinds of lunge,
  calf raises, a glute bridge march, Nordic negatives, jumping jacks, pike
  push-ups, a wall handstand, and mobility work such as cat-cow, 90/90 and
  thread the needle.
- The app rests a drill for two weeks after showing it, so it stops
  offering the same few drills. Swapping past a drill rests it for longer.
- The Archangel Knight archetype uses the Starcom mark, in cyan.

## 1.1 (build 3), 29 Sep 2026

- Times can show as 2:30 PM. Settings › The app › Clock follows the
  phone's setting by default.
- A new archetype, The Archangel Knight, for someone who works long nights
  looking after other people: self-defence, endurance, flow arts and a
  tested standard.
- Standards: an archetype can carry a set of test marks with a retest
  date. The Knight's standard is a B+ on six tests, retested every 90 days.
  Goals shows whether you meet it, what is short and what is out of date.
  It does not change your training.
- About 250 lines of app text were rewritten to be plainer.
- Fixed: the App status row ran off the bottom of the screen.
- Fixed: "Reset to factory defaults" deleted the whole chime plan on one
  tap. It now asks first and says what it deletes.

## 1.0 (build 2), 24 Sep 2026

The first public release.

### The day

- **Daily Sets**: seventeen tracks, including push, pull, squat, hinge,
  the trunk, hangs, breath, posture, stillness, mobility and flow, spread
  across the day as rounds and sized to how much of your day is free.
- **Chimes** that ask for one thing and can be answered from the
  notification. They adjust to the weather, the daylight, the place you
  are in, how much noise you can make and what you carry.
- **My day**: when chimes may sound, which days they run, and a day that
  can end after midnight.
- **Modes** for weeks that are not normal: away from home, at a festival,
  hurt, or taking the day off. Ending one does not count as quitting.
- **Blocks**: the Comeback is a four-week ramp-in. Festival Six builds to
  a date you set, with a lighter final week and a recovery day after.

### What you are training

- **Eleven archetypes** to start from, and eight packs you can turn on:
  dance, dance combat, martial arts, flow props, yoga and tai chi, jumps,
  runs, and military test standards.
- **Practice skills** for every flow prop, dance and dance combat, in
  tiers: pick a tier, an intensity and a move.
- **A character sheet** of fifteen attributes that rise from what you do.
- **Goals**: your push-ups today, the tests you train toward, and a goal
  for each element. Letter grades appear only with the military tests
  pack, and only after you choose which score charts to use.

### Yours, on your phone

- **No account, no server.** An export you keep, and a restore that puts
  it back exactly, or refuses and leaves what you had.
- **Your places**: what each place has, what it does not allow, and what
  you carry with you.
- **Hurt mode** skips drills that load the hurt part, and stays on when
  you pick another mode.
- **Demo mode** for screenshots, which never touches your own data.

### Underneath

- Chimes keep working when the app is killed: a foreground service runs
  all day, backup notifications cover the gaps, and a heartbeat tells you
  when chimes did not sound.
- One APK per phone architecture (9–10 MB) as well as a universal one
  (22 MB).
- Release builds are signed with the author's key. A clone without the key
  builds debug-signed.
- A CI workflow is set up to run the tests in two timezones. It does not
  run on this repo at the moment.
