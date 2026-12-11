# What you train with (a brainstorm)

Status: built in September 2026. Places, limits (including `lowCeiling`)
and the kit groups are in `RaveLiteApp/src/domain/profile/kit.ts`. See
"Decided and built" below. The first two parts describe the kit list as
it was before that work.

The kit list has eleven items and one axis: *things you have*. It works,
and the tile UI is the clearest thing in Settings. But it cannot say
several things that are true of the author's own training, which shows
it is too small.

## The main gap: limits

Every constraint described so far is a **limit** on what you can do,
rather than something you own. For example:

- a yard full of mosquitoes in summer
- a training room with a low ceiling
- no gym equipment, so bodyweight only

The model has one limit, `noise`, and it is doing the work of all of
them. Everything else is phrased as something missing. That is
different, because *not having a yard* and *having a yard full of
mosquitoes in July* produce different programs.

**Limits remove what a room can do, and they are the reason a
substitution exists.** They should be first-class in the model.

Candidates, all of which change what can be prescribed:

| Limit | Removes |
|---|---|
| **Low ceiling** | jumps, overhead presses, staff spins above the head |
| **Neighbours below** | anything with impact: skips, jumps, bounding |
| **People around** | floor work, loud breathing, anything that looks odd |
| **Tight space** | anything needing more than arm's length |
| **Bugs outside** | static outdoor work in season (the app already tracks this per day) |
| **No shoes** | sprinting, bounding, kerb work |

The low ceiling is the strongest case. It is a hard physical limit, it
is common (basements, lofts, vans), and the kit list could not express
it when this was written.

## The second gap: hang points are not one thing

`hangPoint` is a single tile, but many hang points are low. A bar fixed
just under a porch roof, for example, can be reached without jumping,
and your feet touch the ground unless you bend your knees.

That is a **low** hang point. It allows rows, dead hangs with bent knees
and assisted pull-ups. It rules out full hangs, leg raises and anything
needing clearance. A high bar allows all of it. One tile cannot say
which, so the program has to guess, and it guessed high.

Splitting into **low** (feet reach the floor) and **high** (you hang
clear) is one extra tile and fixes a real mis-prescription.

## Everything else, by category

Items in the list at the time are marked ✓.

**Surfaces** (what is under you)
✓ somewhere to stand · ✓ a mat or carpet · grass · sand · hard outdoors

**Structures** (what you push, pull or step on)
✓ a wall or doorframe · ✓ a sturdy chair or step · ✓ stairs ·
a table or desk edge · a bench · a kerb · a railing or post

**Hang points** (*split from one item*)
a low bar or edge (feet reach) · a high bar (you hang clear) ·
a beam or branch · a playground frame

**Load** (something heavy enough to matter)
✓ bricks or a loaded pack · water jugs or bottles · a sandbag ·
rocks or logs

**Tools** (things you hold)
✓ a staff · ✓ a ball · a skipping rope · a resistance band ·
a towel · poi · a sword or sabre

**Space** (where you can go)
✓ a yard or garden · ✓ streets to walk or run · a park · a hallway ·
a stairwell · a balcony

That is roughly **thirty items across six groups**, plus six limits.

## A loose end

Several stand-in drills, such as `fire.towel-door-row` and
`earth.towel-pinch-hold`, assume a towel that is not in the kit list.
They are offered to everyone. That is probably right (everyone has a
towel), but it should be a decision rather than an omission.

## The UI

The tiles stay. They are the clearest thing in Settings. The `+N drills`
count on each tile is the best idea in the panel, because it explains
the model on its own.

What changes is only the arrangement:

- **Six labelled groups**, each a tile grid of four to seven. A group is
  easy to scan. Thirty loose tiles are not.
- **Limits get their own section, visually distinct.** They are drawn as
  something taken away rather than something gained, so nobody reads
  them as features. Their count reads `−N drills`.
- **Start from a room instead of a blank list.** Three or four presets
  (*a quiet flat, a house with a yard, a basement, a park nearby*) tick a
  sensible set, and then the tiles refine it. Nobody should face thirty
  switches at once.
- **The drill count stays on every tile**, because it is what makes the
  list useful.

## Not proposed

- **No gym equipment.** The pack validator already rejects any drill
  mentioning weights or machines, and the premise is a body, a floor and
  whatever is in the room. A dumbbell tile would break that premise.
- **No pool.** Water here is flow, stretching and drinking water.
- **Do not let limits become difficulty.** A limit removes drills. It
  must never scale the program down, because the day shape does that,
  and two settings doing one job would contradict each other.

---

# Places, and what the data says (round two)

Measured 21 Sep 2026 against the expanded model as built (not yet
committed).

## Three findings

**1. Twelve of the thirty tiles added no drills.** Sand, bench, rail,
beam, frame, water jugs, sandbag, band, poi, hallway, stairwell and
balcony were all `+0`. Staff and rope added one drill each. A tile that
adds nothing makes people think the tiles do nothing.

| Group | Tiles, with the drills each adds to a bare room |
|---|---|
| Under you | mat **+42** · grass **+30** · sand 0 |
| Around you | chair +3 · stairs +2 · kerb +5 · bench 0 · rail 0 |
| To hang from | low +7 · high +7 · beam 0 · frame 0 |
| Something heavy | bricks +3 · jugs 0 · sandbag 0 |
| In your hands | ball +2 · staff +1 · rope +1 · band 0 · poi 0 |
| Where you can go | park **+32** · yard **+30** · streets +4 · hallway 0 · stairwell 0 · balcony 0 |

**2. Global limits are wrong for anyone with more than one place to
train.** Someone whose indoor room has a low ceiling may also have a
yard. Ticking *low ceiling* removes six jumps (jump squats, broad jumps,
tuck jumps, skater bounds, pogo hops, vertical jumps) that are all
doable in the yard. The limit is true of a room, and the model applies
it to a person.

**3. Some limits remove a lot.** In the author's profile, *Not much
room* removed about 80 of ~185 drills, and *people around* removed about
60. They are too blunt as a single switch, because an office is tight
and a yard is not.

## The idea: places instead of a flat list

Training can be described as a few places, each with its own kit *and*
its own limits. For example:

| Place | Has | Rules out |
|---|---|---|
| A basement room | mat, floor, wall | low ceiling: no jumps, hangs, running, staff |
| A yard | grass, bricks, room for a staff | static work when mosquitoes are out |
| A porch | a **low** hang point (feet reach the ground) | anything up-and-over (only assisted, inverted or tucked) |
| The rest of the house | stairs, a chair, a wall, a hallway | a low ceiling downstairs |
| The neighbourhood | a hill, a kerb, the block loop | nothing |

A drill is doable if **any** place allows it. Low ceiling becomes a fact
about the basement instead of the person, and the jumps come back in the
yard.

What places would bring together, which were separate at the time:

- **Kit and limits** both become properties of a place.
- **Venues.** The library already tags drills `mat`, `yard`, `porch`,
  `house` and `neighborhood`. Places generalise venues.
- **Weather.** Rain already moves outdoor drills inside. That is "use a
  different place", and the indoor place's limits should apply when it
  does. At the time they could not, because there was no indoor place.
- **Time of day, later.** Someone might train in the yard in the morning
  and sit at a desk the rest of the day. A chime could offer only what
  the place you are probably in allows.
- **Modes.** Travelling is a temporary place, such as a hotel room.

## A better walkthrough

The author asked for a better way to *go through* the options. Places
give it a familiar shape:

1. **Where do you train?** Pick from templates: a mat or bedroom floor,
   a basement, a yard, a porch or balcony, a hallway and stairs, a park,
   the streets, a desk at work. Most people pick two to four.
2. **For each place, what is there?** Pre-filled from the template, and
   only that place's groups are shown. A basement never asks about sand.
   Each list is five to eight tiles instead of thirty-one.
3. **Ask a question where a distinction is subtle.** "Can your feet
   touch the ground while you hang?" is clearer than two tiles called
   *low* and *high*. The answer sets the tile, and the tile is there to
   change it later.

The tiles stay, because the author likes them. Places decide which tiles
belong on which page.

## Filling the empty tiles

Three ways, in order of cost:

**Implication.** Some items are really other items. A beam or branch
*is* a high hang point, a playground frame is a high hang point with
bars, a balcony has a rail, a stairwell has stairs, and a park usually
has grass, a bench and a frame. Letting an item imply others turns
several zeros into real numbers with no new drills.

**The band is the most useful empty tile.** Pull-aparts and face pulls
are standard work for Screen Shoulders (UCS). Banded bridges and
clamshells are standard for Tipped Pelvis (APT), and band dislocates for
mobility. It feeds the posture problems system directly and costs almost
nothing to own.

**New drills for the rest**, with the obvious candidates:

| Item | Drills it could carry |
|---|---|
| Bench | step-ups, incline push-ups, bench dips, box jumps (outdoors) |
| Rail or post | rail rows, supported single-leg work, calf raises, standing splits |
| Water jugs | farmer carries, goblet squats, halos, suitcase carries |
| Sandbag | bear-hug carries, shouldering, sandbag squats and cleans |
| Sand | sand sprints, barefoot balance, soft-landing jumps |
| Hallway | shuttle runs, walking lunges, bear crawls, footwork lines |
| Stairwell | stair runs and sprints |
| Poi | poi spinning (see below) |

## A flow toys group

Staff is one tile in *In your hands*, and poi adds nothing. Flow arts
has many props, and this app is for ravers: **staff, double staff, poi,
hoop, fans, levitation wand, rope dart, contact ball, buugeng, dragon
staff.** A *Flow toys* group, fed by the existing staff and dance packs,
fits the app's purpose best. It is also the group where the author knows
more than the app does.

Two other candidates: **a speaker** (for dancing to a beat, and later
the beat recognizer) and **a mirror** (to check form in dance, martial
and flow).

## Empty tiles

Until an item has drills, its tile should say so. There are two options.
Hide it, or show **"No drills yet. Suggest one."** and open the drill
issue template. The second turns an empty tile into a way to contribute,
which is what the pack format was built for.

## "The thing that would add most"

`unlockCount` already has the number. One line above the tiles, such as
*"The thing that would add most here: a mat, +42 drills"*, tells a new
person where to start. It disappears once the big ones are ticked.

## Recommendation

Build **places**. It fixes a real mis-prescription (six yard jumps lost
to a basement ceiling). It gives the walkthrough a familiar shape, it
shrinks every tile list to one room, and weather and time of day need
the same model. The flat expansion built on 21 Sep still applies. Its
items, groups, labels, symbols and limits all carry over, and move from
the person to the place.

---

# Decided and built (21 Sep 2026)

The author chose **places**, **drills for every tile**, and all four
content groups at once.

## The model (`domain/profile/kit.ts`)

- A person has **places**, each of one kind, such as a room, a basement,
  the rest of the house, a desk at work, a stairwell, a yard, a porch or
  balcony, a park, the streets or a beach. Each place has its own things
  and its own limits.
- **What you carry** (bricks, jugs, a sandbag, a band, a rope, a ball and
  nine flow toys) is claimed once and counts in every place.
- A drill is doable if **one** place allows it: its venue, what it needs
  and no limit against it, all in the same place.
- Needs can be **any of** a list. A shoulder roll needs grass, a mat or
  sand. A face pull needs a band and something to tie it to.
- **Hanging is a question** per place, with the answers no, feet touch,
  I hang clear, and both. It is not two tiles.
- A profile from before places reads as one place, the same as before.
  Migration v10 splits a stored flat kit into a room (with the old limits
  on it), a yard, a porch and the streets, and the author's program comes
  out identical (tested against the golden week).

## The content (`domain/exercises/kit/`)

There are 68 new drills. 21 are for things you carry, 27 for things a
place has and 20 for flow toys. Every tile anyone can tick now adds at
least one drill somewhere, and a test checks it. Beam became something
to balance on. Balcony was removed as a tile, because a porch or balcony
is a place.

## Found on the way

- **A fresh install never saw setup.** Migrations run from v0 on a new
  phone, v8 wrote the author's kit into it, and setup does not show once
  a profile exists. v8 now only writes it into an install with history,
  and an unsaved profile is a bare room.
- **Editing kit while travelling saved the hotel room over it.** The
  panels loaded facts with the mode applied and saved them back.
- **"Try this now" ignored kit.** It ranked every drill in the element.
- **A profile read before migrations stayed old all session.** The
  background notification handler hydrated storage without migrating,
  and the profile cache kept whatever was read first. It migrates now,
  and migrations clear the cache.
- **v9 was already used.** A development build ran an earlier v9 (the
  hang split alone) on the author's phone, so places are v10.
- **Shadow rope and curb walk were gated on things they do not need**,
  and the tucked L-sit on a hang point it never uses.

## Still open

- Naming a place ("The mat", "The backyard"). The kind's name is used.
- Weather could close outdoor places instead of swapping drills.
- Time of day could guess which place you are in.
- Dragon staff, a speaker and a mirror were left out, because there were
  no suitable drills yet.

---

# Flow without fighting, rain and a mirror (round three, 21 Sep 2026)

The author's brief for this round: the app supports flow props, not
everybody training wants to fight (some are good-vibes ravers), and
other flow props are welcome.

## Flow and fighting are separate packs now

- **Flow arts** (the pack id is still `staff`, which stored profiles
  name) is every flow prop: staff, double staff, poi, hoop, fans, wand,
  rope dart, contact ball, buugeng, dragon staff, flags, light gloves,
  juggling, devil sticks. Practice lists only the props you have.
- **Staff combat rounds** and the **one-handed sword form** moved to
  Martial basics, under "With a staff". A Raver or a Flow Artist (neither
  carries Martial) is never handed strikes and blocks for owning a staff.
- **Morning blocks have stand-ins.** This was found while checking the
  above. Without Martial, Friday's "Strikes, blocks and stances" emptied,
  and an empty block **threw** when its chime fired. That happened every
  Friday, for every non-combat archetype. Each fighting piece now has a
  flow or dance stand-in first and base drills after, the block is
  renamed when they are used ("Power, hands and balance"), and an empty
  block falls back to the plan's own pick instead of crashing.

## Rain is a choice

Weather → *In the rain*: **Inside** (the default, as before), **Run in
it** (runs stay out), or **Train in it** (nothing moves). Some people
choose to run in the rain, as the harder session. **Thunder** (WMO codes
95, 96, 99) sends everybody in whatever they chose, like ice and
dangerous heat.

## A mirror tile, and no speaker tile

- **A big mirror** is a tile (full-length, or big enough to see yourself
  move in). It adds a posture check, a squat check, a groove check, a
  flow-plane check and a guard check. Mirror Presence stays open to
  everyone. Any bathroom mirror works for it, so gating it would repeat
  the towel mistake.
- **A speaker** was meant as music for beat drills. Everybody who has the
  app has a phone that plays music, so it would be a tile nobody unticks.
  Headphones versus a speaker only matters for noise, which *Neighbours
  below* and *How loud you can be* already cover. The music question
  belongs to the beat recognizer, later.
- **Filming yourself** uses the camera as a mirror. *Film one round,
  watch it once* is in Dance, Flow arts and Martial. It needs no tile,
  because every phone has a camera, and nothing in it is for posting.
