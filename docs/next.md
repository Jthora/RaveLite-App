# What is next

Open work, roughly in order. Finished work is in the git history and
[CHANGELOG.md](../CHANGELOG.md). [architecture.md](architecture.md)
describes the app as it is.

## Needs the maintainer

These need the maintainer's accounts.

- **Testers.** Add tester emails to the Firebase `testers` group, so builds
  reach them through App Distribution ([releasing.md](releasing.md) §3).
- **F-Droid.** Submit to IzzyOnDroid, then to F-Droid. The F-Droid merge
  request needs a GitLab account ([f-droid.md](f-droid.md)).
- **Firebase Test Lab.** A run for each release, on real Samsung, Oppo and
  vivo hardware.
- **CI.** GitHub Actions is billing-locked on this account.
  `.github/workflows/checks.yml` runs on pull requests once that changes.
- **An iOS app.** It needs the Apple Developer Program ($99 a year) and a
  chime engine built on scheduled notifications, because iOS stops apps
  in the background. Until then, iPhones use the web version
  ([architecture.md](architecture.md#the-web-build)). A TestFlight public
  link would be the first step.

## Store listing

- A 512 × 512 `icon.png` in
  `RaveLiteApp/fastlane/metadata/android/en-US/images/`, for F-Droid.

## Phones the app has not run on

See [devices.md](devices.md).

- **Name the force-stop.** A stop from the notification shade cancels every
  alarm the app holds. The heartbeat records the gap afterwards. Keep
  chimes working should also say that a force-stop caused it, because the
  person can avoid doing it again.
- **Small screens and large text.** Check a 320 dp screen at 1.35× text on
  a demo-mode install. `adb shell wm size 720x1520` and
  `adb shell wm density 240` set it up, and `adb shell wm size reset` puts
  it back.
- **A first-day checklist for testers.** Does a chime sound, does it
  survive a night, does it come back after a reboot, and what does Keep
  chimes working say.
- **Android 17.** Run `scripts/version-pass.sh` on an Android 17 emulator.
- **More phone makers.** In order: a Samsung, a Pixel or a Motorola, an
  entry-level phone on Android 13 or 14, and a Tecno or Infinix.

Testing should answer these questions:

- Does the foreground service survive a night on phones from other makers?
  Samsung puts unused apps to sleep, and Transsion phones stop foreground
  services.
- Do the maker steps in Keep chimes working help? They come from
  documentation and user reports.
- Does setup make sense to someone new to the app?
- Does the adaptive ramp suit people other than the author?

## The stack

- **React Native 0.73.5 to 0.81.** 0.73 no longer gets security fixes. Its
  native libraries use 4 KB page alignment, so phones with 16 KB pages
  (such as a Pixel 8 or 9) show a compatibility dialog at launch. 0.81 fixes
  both, and it is the last version before the New Architecture is
  required. Keep `targetSdk 34` through the upgrade.
- **Notifee.** The library was archived in April 2026, and its last release
  was in December 2024. It works today. Decide whether to keep it, fork it
  or replace it once it is clear how much the chime layer still needs to
  change.
- **`targetSdk` 35 or 36, for Google Play only.** Raising it forces an
  edge-to-edge layout (React Native 0.73 does not apply window insets) and
  predictive back (which breaks the Back handling the sheets use). F-Droid
  and direct APKs need neither.

## Features

- **Symbols on the remaining screens.** The element pages, the info cards
  and Goals are still mostly text.
- **The other service tests.** Army, Navy and Coast Guard tests as packs,
  one for each service, with equipment events tracked but not trained.
  Read [military-tests.md](military-tests.md) first.
- **Languages.** Choose the language from the phone, as units do. Most
  strings are written inline in components and need moving out first.
- **Marks.** Achievements worked out from the journal, never stored.
- **Choosing a posture problem to work on**, on the character sheet.

## Not planned

- **Perks or traits that change numbers.** The character sheet records
  what was done. See [perks-traits-flaws.md](perks-traits-flaws.md).
- **A second UI for any setting.** Setup uses the Settings panels, and the
  packs own the curriculum.
- **More archetypes or packs** before there is evidence of which ones
  people pick.
