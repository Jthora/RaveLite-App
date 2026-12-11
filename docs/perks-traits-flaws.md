# Perks, traits and flaws (a recommendation)

Status: the first item below, flaws, was built in September 2026. The app
calls them posture problems (Settings › You, and
`RaveLiteApp/src/domain/profile/flaws.ts`). Marks are not built.

**Short answer: flaws yes, under a better name. Traits no. Perks only if
they never touch a number.**

The instinct is right. The app has a lot of RPG features and not much
*agency*. But two of the three proposals would break what makes the rest
of it work.

## What the app already has

- **Fifteen attributes**, 0–100, grown by use.
- **A character level**, from XP, costing 500 × n.
- **Harmony days**, grades from D− to A+, streaks, tested maxes.
- **Corrections** (UCS, APT, Hourglass), already stored on the profile
  and already steering which drills appear.

That is already a lot of scoring. The useful question is what is
missing.

## What is missing: agency

Attributes are **passive**. They go up, and you watch them go up. Nothing
on the character sheet is a decision. Every good RPG progression system
is a series of choices with costs. This app does not have that, and it
should.

## Flaws: yes, and they already exist

`corrections: ['UCS', 'APT', 'Hourglass']` **are flaws.** Upper Crossed
Syndrome is a rounded-shoulder, forward-head posture from years at a
desk. It is a recognised posture pattern. The app already knows about
it, already picks drills for it, and at the time presented it as a
settings checkbox.

Presented as a flaw, with a name, an explanation and a visible condition
for clearing it, it would be the best content in the app:

> **Upper Crossed** · Fire
> Years at a desk have shortened the front of your chest and switched off
> the muscles between your shoulder blades.
> *Clears at:* wall angels 3 × 10 without your ribs flaring, held across
> four weeks.

It needs no new mechanics, only a rename, a card and a condition. Unlike
a perk, it is **true**. The app would be naming what it already trains
for, instead of inventing a status.

It also gives real agency. You choose which flaw to work on, and the
program leans that way.

## Perks: only as records, never as modifiers

A perk that gives **+10% Focus XP** or **one extra set before the ramp
cuts** would make the character sheet a game score rather than a record
of what you did.

The app depends on **each number meaning what it says.** 85% of
prescribed sets is 85% of prescribed sets. A tested max is a tested max.
If a perk inflates one of those, the sheet stops being a measurement,
and the ramp loses the feedback it adjusts from. You could no longer
trust the app's read on you, and that trust is the reason to let it
choose your training.

Recognising things that really happened is safe:

> **Two-Minute Plank**. Held 120 seconds, 4 Aug.
> **Hundred Days**. Answered a chime on 100 separate days.
> **Off-Hand**. Staff figure-8 as long on the left as the right.

These are records. They change nothing and cannot be gamed. Call them
**marks** instead of perks. The app already uses "marks" for standards,
and the word says what they are.

## Traits: no

Every useful trait, such as "morning person", "quiet flat" or "no floor
space", is already a **Fact**, and Facts already drive the program. A
trait system would be a second vocabulary for the same data, and two
vocabularies for one thing make a settings screen contradict itself.
Three packs were cut earlier for the same reason.

## Proposal, in order

1. **Flaws.** Rename corrections, and give each one a card (what it is,
   why you have it, what clears it) and a visible condition. This reuses
   the info card system. *Small.*
2. **Marks.** An achievements shelf on the character sheet, worked out
   from the journal instead of stored, so they always match the log.
   *Medium.*
3. **Choosing a flaw to work on.** This is the one real decision. It
   tilts the focus wheel toward that flaw for a block. *Medium, and only
   after 1.*

No modifiers anywhere.

## Open questions

Video-game feel also comes from *texture*: colour, sound, a glyph for
everything, a level-up that feels like one. The author has asked
separately for a much bigger palette and more symbols. That may give
most of what "perks" was meant to, without changing any number.

If the app still feels flat after that, the missing thing is agency, and
the answer is choosing a flaw to work on.
