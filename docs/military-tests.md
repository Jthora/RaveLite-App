# How military can this app get?

**Researched 21 Sep 2026.** Status: a proposal, not built. The app still
has one `military-tests` pack, for the Air Force, Space Force and
Marines.

Short answer: it can take somebody most of the way to almost every
service fitness test, and all the way to some. It cannot claim "any
branch, any programme". The reason is the app's own premise, which rules
out the equipment some tests need.

## How many tests are there?

There are two tiers, and they work differently.

### Annual service tests (tier 1, eight)

| Test | Branch | Events |
|---|---|---|
| **AFT** (Army Fitness Test) | Army | 3-rep-max hex bar deadlift · hand-release push-ups · sprint-drag-carry · plank · 2-mile run |
| **CFT** (Combat Field Test) | Army, combat arms | 1-mile run · 30 dead-stop push-ups · 100 m sprint · 16 × 40 lb sandbag to a 65" platform · 50 m carry. Pass/fail, age- and sex-neutral |
| **PRT** | Navy | push-ups · plank · 1.5-mile run *(or 500-yd swim, 2000 m row, 12-min bike)* |
| **PFA** | Air Force | push-ups or HR push-ups · sit-ups, crunches or plank · 1.5-mile run or HAMR shuttle |
| **HPA** | Space Force | as PFA, but a 2-mile run, twice a year |
| **PFT** | Marines | pull-ups or push-ups · plank · 3-mile run |
| **CFT** | Marines | 880-yd run · 2 min ammo can lifts · 300-yd maneuver-under-fire shuttle |
| **PFT** | Coast Guard | push-ups · plank · 1.5-mile run, 12-min swim or 2000 m row. Service-wide from 1 Jul 2026 |

The app has **three** of these today: USAF, USSF and USMC PFT, plus some
USMC CFT events. Army, Navy and Coast Guard are missing entirely.

### Selection screeners (tier 2, dozens)

These are entry gates rather than annual tests, and each pipeline has
its own:

- **Navy SEAL PST.** 500-yd swim · push-ups · sit-ups · pull-ups · 1.5-mile run
- **Pre-RASP.** 53 push-ups · 63 sit-ups · 4 pull-ups · 2-mile ≤ 14:30 · 6-mile ruck @ 35 lb ≤ 1:30
- **Ranger School RPA 2.0.** Since Apr 2025, a 14-minute combat circuit, 4-mile run and chin-ups, with no push-ups or sit-ups
- **AF Special Warfare PAST/IFT**, Special Forces, MARSOC, and so on

"Dozens" is the accurate count, and it grows if you include allied
services.

## What the app can and cannot do

The app's premise is **a body, a floor, and whatever is in the room**.
The pack validator enforces it by rejecting any drill that mentions a
gym, weights or a pool. That premise decides most of what follows, and
sets the limit.

**Fully trainable today.** The app can train push-ups, hand-release
push-ups, dead-stop push-ups, sit-ups, crunches, planks, pull-ups,
chin-ups, runs at every distance, sprints and shuttle runs. That is **every
event** of the Navy PRT, Air Force PFA, Space Force HPA, Marine PFT and
Coast Guard PFT (bar the swim option), and the running and pressing halves
of everything else.

**Trackable but not trainable.** This covers the hex bar deadlift, sandbag
lifts, ammo can lifts, sled drags, rucks and swimming. The app can hold a
result, grade it and chart it. It cannot prescribe the training, because
prescribing it would mean recommending equipment the app promises not to
need.

**This limit comes from the premise.** A soldier preparing for the AFT
needs a hex bar. The app must not claim to prepare anyone for an event
it cannot train.

## Proposal

A **`military-tests` pack per service**, replacing the single one that
exists. Packs suit this, because they are pure data, need no app code,
and are already validated and documented.

1. **Split the existing pack** into `usaf`, `ussf`, `usmc`. No new
   content, only clearer grouping.
2. **Add `army`, `navy`, `uscg`.** Bodyweight and run events use existing
   drills. Equipment events are added as *trackable*, with a line saying
   what you will need and where.
3. **Add a `selection` pack** for the screeners, which are mostly
   bodyweight and running and therefore mostly in scope. Pre-RASP and the
   SEAL PST are almost entirely trainable in this app. Only the swim and
   the ruck are not.
4. **Every scoring table gets a `checkedOn` date** and a source link.

## Standards are changing

**These standards are changing quickly.** In the eighteen months before
this note, the AFT replaced the ACFT (Jun 2025), Ranger School moved to RPA
2.0 (Apr 2025), the Army added the Combat Field Test (Apr 2026), the
Coast Guard went service-wide (Jul 2026), and the Pentagon codified
standards across all branches (31 Aug 2026).

A wrong table is worse than no table when somebody is training to keep
their job. So:

- Every table carries the date it was checked and where it came from.
- The app already says its numbers are unofficial. That line stays, and
  should be more prominent.
- Tables are in packs, so a contributor can correct one with a data
  change instead of an app release.

## The question

> Can anyone who wants to join any publicly-known training programme use
> this app to pass a physical fitness exam from any military branch?

For the **Navy, Air Force, Space Force, Marines and Coast Guard annual
tests**: yes, once the packs are written, because every scored event is
bodyweight or running.

For the **Army AFT** and both **combat fitness tests**: partly. The app
can run the whole programme except the loaded events, and should say so
instead of leaving them out without comment.

For **selection pipelines**: mostly, with the same caveat, plus swimming
and rucking. Nobody should be told an app prepared them for BUD/S.
