# Accounts and releasing

What only you can do, in the order that avoids painful mistakes, and what
is already automated.

Read the first section before doing anything else in this file.

---

## Start here

Each step is explained in full further down. Most of the one-time work is
done. What follows is what is left, and what comes round again.

### Done, once, and not again

- Signing key made and backed up
- Repo public and current
- Description and topics set
- Screenshots taken
- v1.0.0 published
- The author's phone moved onto a signed build

### Every release, in this order

| # | Step | Where |
|---|---|---|
| 1 | **Bump `versionCode`** in `android/app/build.gradle` | §2a |
| 2 | `scripts/build-release.sh` | §2a |
| 3 | `gh release create`, draft first, then publish | §3b |
| 4 | Check it downloads anonymously and the SHA matches | §3b |
| 5 | `scripts/distribute.sh "what changed"`, only if using Firebase | §3 |
| 6 | `scripts/deploy-web.sh`, which publishes the web version | [architecture.md](architecture.md#the-web-build) |

### Still outstanding

| Step | Where |
|---|---|
| **Restore the author's data** onto the phone from the export | the phone |
| Add tester emails to the Firebase `testers` group | §3 |
| A 512×512 `icon.png` for the fastlane metadata | §4 |
| Submit to IzzyOnDroid, then F-Droid | §4 |

Nothing here is irreversible except the signing key, which is already
made. Keep its backup.

---

## 0. The one irreversible thing

This is done. The release key exists and published releases are signed
with it. The steps stay here for a new machine, or for a phone that
still has a debug-signed build.

A build made without the key is **debug-signed**. The debug key is a
public key that ships with Android, so every developer has it, and a
build signed with it is not something to hand to testers.

A build signed with the real key **cannot install over a debug-signed
app.** Android refuses signature changes. The only way through is to
uninstall, which deletes everything RaveLite knows about you.

So the order is fixed:

1. Open RaveLite → Settings → **The app** → **Your data** → **Export**,
   and save the file somewhere that is not the phone.
2. `scripts/make-keystore.sh`
3. `scripts/build-release.sh`
4. `adb uninstall com.raveliteapp`
5. Install the new APK.
6. Settings → **The app** → **Your data** → **Restore**, pick the file.

Do step 1 even if you plan to stop after step 2.

---

## 1. GitHub (done)

Public at **github.com/Jthora/RaveLite-App**, `main` current, `gh`
logged in as `Jthora`. Description and topics set 23 Sep 2026.

A large first push can fail with `RPC failed; HTTP 400`. That is a
buffer limit, not a rejection. Retry with
`git -c http.postBuffer=524288000 push`, then check that `origin/main`
moved instead of trusting the exit code.

### CI: none runs

GitHub Actions on this account is billing locked. Jobs are refused before
they start, so nothing here is checked by a machine. Run the three
commands in [CONTRIBUTING.md](../CONTRIBUTING.md) yourself.

`.github/workflows/checks.yml` is kept anyway, on pull requests only. It
costs nothing and starts working by itself the day the billing changes.
It used to run on pushes to `main` too, which put a failure mark on the
repo's front page for every push, although no job ran.

`release.yml` is **deleted**. It attached a *debug-signed* APK to any
`v*` tag, next to four properly signed ones. Android refuses to replace
an app signed with one key by a build signed with another, so anyone
who took the wrong file would have to uninstall, and lose their training
log, to get back on the real builds. Releases are published by hand
(§3b), which is safer whatever happens with billing.

Downloads are not affected by any of this. **Releases are file hosting,
not compute.** They are free and unmetered on a public repo. This was
verified: an anonymous download of the v1.0.0 universal APK returns the
whole file with a SHA-256 matching the local build.

---

## 2. The signing key

```
scripts/make-keystore.sh
```

It asks for a password twice, writes `~/.ravelite/release.keystore`, and
appends four properties to `~/.gradle/gradle.properties`. Neither is in
the repo, and the Gradle config only uses them if they exist. So anyone
cloning the repo still gets a working debug-signed build.

**Back up both files somewhere off this laptop.** If you lose them, you
can never update anyone who installed a signed build.

---

## 2a. Bump the version, every build

`android/app/build.gradle` holds `versionCode` and `versionName`, and
nothing bumps them automatically. **Raise `versionCode` by one before
every build you give to anybody.**

A beta ships many builds, and `versionCode` is the only thing that tells
them apart. Android refuses to install an older one over a newer one, App Distribution uses it to decide what a tester
is offered, and F-Droid will not accept a tag whose code has not moved.
Ship two different APKs as "1.0 (1)" and no bug report can be tied to
the code that caused it.

`versionName` is what a person reads ("1.0", "1.1"). `versionCode` is
the integer that must only ever go up. Settings › The app › App status
reports both, so a tester's Copy says which build they are on.

## 3. Firebase App Distribution

This is the only part that needs a Google account.

1. **Create the project.** console.firebase.google.com → *Add project* →
   call it `ravelite`. Turn Google Analytics **off**. This app has no
   analytics, and the README says so.
2. **Add an Android app.** Package name `com.raveliteapp`. Nickname
   whatever you like. You do **not** need `google-services.json`. App
   Distribution uploads an APK and does not link a library into the app,
   so the app stays free of Firebase code.
3. **Copy the App ID**, which looks like
   `1:123456789012:android:abc123def456`.
4. **Save it** where the script looks:

   ```
   mkdir -p ~/.ravelite
   echo "FIREBASE_APP_ID=1:123456789012:android:abc123def456" > ~/.ravelite/firebase.env
   ```

5. **Install the CLI and log in**, once:

   ```
   npm install -g firebase-tools
   firebase login
   ```

6. **Make a tester group** called `testers` in the App Distribution
   section, and add email addresses. Each tester gets an invite, installs
   the Firebase App Tester app, and updates arrive there.

Then every release is:

```
scripts/build-release.sh
scripts/distribute.sh "what changed"
```

`distribute.sh` refuses to upload a debug-signed APK, because every
tester would then have to uninstall, and lose their data, to move to a
signed build.

---

## What it says it is

Revised 11 Dec 2026. **For Ravers and Super Heroes** is the opening line
on every surface. After it, the app is described plainly: a training app
that chimes through the day, where each chime asks for one small thing.
The README, the store listing and CONTRIBUTING use the same plain
description, and none of them describe the app or the five elements
with metaphor.

The opening line narrows the audience. People the app also serves, such
as a shift nurse, a parent or somebody training for a USAF score chart,
have archetypes too. The README covers them under "Not only for the
dance floor".

Surfaces kept in step: `README.md`, `CONTRIBUTING.md`, the fastlane
`short_description` / `full_description` / changelog, and the GitHub
description above. If one changes, they all change.

## 3b. Publishing a GitHub release (how people get the app)

This is the open beta. It is free, with no store, no account and no
invite. A public repo's releases are file hosting rather than compute, so
the Actions billing lock does not affect them.

1. **Bump `versionCode`** (§2a) and build:

   ```sh
   scripts/build-release.sh
   ```

2. **Tag and publish**, attaching all four APKs:

   ```sh
   gh release create v1.0.1 \
     RaveLiteApp/android/app/build/outputs/apk/release/app-universal-release.apk \
     RaveLiteApp/android/app/build/outputs/apk/release/app-armeabi-v7a-release.apk \
     RaveLiteApp/android/app/build/outputs/apk/release/app-arm64-v8a-release.apk \
     RaveLiteApp/android/app/build/outputs/apk/release/app-x86_64-release.apk \
     --title "RaveLite 1.0.1" --notes-file notes.md --draft
   ```

   Use `--draft` first. Assets upload one at a time, and without a draft a
   failure halfway leaves a half-published release that people can
   already see. Check them, then
   `gh release edit v1.0.1 --draft=false --latest`.

3. **Verify it from outside**, because that is what a downloader sees:

   ```sh
   curl -sSL -o /tmp/x.apk -w '%{http_code} %{size_download}\n' \
     https://github.com/Jthora/RaveLite-App/releases/download/v1.0.1/app-universal-release.apk
   shasum -a 256 /tmp/x.apk
   ```

   Expect `200`, the full byte count, and a SHA-256 matching the local
   file. Send no auth header, so the check matches an anonymous
   download.

The README's download button points at `/releases/latest`, so it follows
each new release without editing. The version and download-count badges
follow too.

## 4. F-Droid

See [f-droid.md](f-droid.md). It needs the repo public with tags,
screenshots, and a GitLab account for the merge request. The audit is
done, the repo is public with tags, and five screenshots are in place.
What remains is the icon copy and the submission.

---

## The commands, in one place

Everything below has been run at least once and works. The first three
are the release loop. The rest are occasional.

| What | Command |
|---|---|
| Build | `scripts/build-release.sh` |
| Publish a release | `gh release create vX.Y.Z <the four APKs> --title "RaveLite X.Y.Z" --notes-file notes.md --draft` |
| Prove it downloads | `curl -sSL -o /tmp/x.apk -w '%{http_code}' <the release URL>` then `shasum -a 256 /tmp/x.apk` |
| Send to Firebase testers | `scripts/distribute.sh "notes"` |
| Publish the web version | `scripts/deploy-web.sh` (Firebase Hosting, https://ravelite-app.web.app) |
| Re-take the screenshots | `scripts/screenshots.py` (demo mode, never touches real data) |
| Check an Android version | `scripts/version-pass.sh <serial> <apk>` |
| Push, when the pack is large | `git -c http.postBuffer=524288000 push origin today-home:main` |

**The one that cannot be undone** is `scripts/make-keystore.sh`, and it
has already been run. The key is at `~/.ravelite/release.keystore`, with
a backup copy. If both are lost, nobody who installed a signed build can
ever be updated again.
