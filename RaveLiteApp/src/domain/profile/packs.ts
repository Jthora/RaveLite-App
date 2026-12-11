/**
 * Packs — what content exists at all.
 *
 * Facts gate what the room allows, the day shape sizes it, modes override
 * it for a while. A pack is the fourth axis and the coarsest: whether a
 * whole curriculum is part of this person's app.
 *
 * The rule is narrow on purpose. **A drill in no pack is always there.**
 * The base program — push, pull, squat, plank, hinge, breath, posture,
 * stillness, mobility — belongs to everyone, and nothing here can take it
 * away. Packs only add specialisms on top: the dancing, the fighting, the
 * flow props, the tests. Turning every pack off leaves a complete program, and
 * that is the test of whether the split is honest.
 *
 * **Three packs from the plan are not here, deliberately.**
 * `hangs-pulls` and `bricks-carries` are already gated — by kit, in
 * Phase 1: no hang point means the Pull ladder substitutes, no bricks
 * means no carries. A pack over the top would be a second switch for one
 * thing, and two switches for one thing is how a settings screen starts
 * lying. `desk-fixes` is the Posture and Mobility tracks, which are base
 * — as a pack it would be nearly empty, and switching it off would mean
 * offering someone a program with no posture work, which this app should
 * not do.
 */
import {EXERCISE_LIBRARY} from '../exercises/library';
import {
  DISCIPLINES,
  disciplineById,
  type DisciplineId,
} from '../exercises/disciplines';
import type {Exercise} from '../exercises/types';
import type {TrackId} from '../program/types';

export type PackId =
  | 'dance'
  | 'dance-combat'
  | 'martial'
  | 'staff'
  | 'yoga-taichi'
  | 'jumps'
  | 'military-tests'
  | 'runs'
  | 'looks';

/** A named section of a pack's curriculum, as Practice lists it. */
export interface PackGroup {
  title: string;
  ids: readonly string[];
  /** A whole discipline's path — Practice shows it as one card. */
  discipline?: DisciplineId;
}

export interface Pack {
  id: PackId;
  name: string;
  /** One line, second person, for the pack picker. */
  detail: string;
  /** The curriculum, in the order it should be taught. */
  groups: readonly PackGroup[];
  /** Daily Sets tracks this pack turns on. */
  tracks?: readonly TrackId[];
  /**
   * Drills the pack owns that are not part of its taught curriculum —
   * test events, runs the plan schedules rather than you practising.
   */
  extras?: readonly string[];
}

/** A discipline's path, in order. */
const pathOf = (id: Parameters<typeof disciplineById>[0]): readonly string[] =>
  disciplineById(id)?.ids ?? [];

export const PACKS: readonly Pack[] = [
  {
    id: 'dance',
    name: 'Dance',
    detail: 'Steps, waves and grooves.',
    groups: [
      {title: 'Dance', ids: pathOf('dance'), discipline: 'dance'},
      {title: 'On film', ids: ['heart.film-and-watch']},
    ],
  },
  {
    id: 'dance-combat',
    name: 'Dance combat',
    detail:
      'Fighting as dance, to music: capoeira, beat combos, tricking and staff.',
    groups: [
      {
        title: 'Dance combat',
        ids: pathOf('danceCombat'),
        discipline: 'danceCombat',
      },
      {title: 'On film', ids: ['heart.film-and-watch']},
    ],
  },
  {
    id: 'martial',
    name: 'Martial basics',
    detail: 'Basic strikes, blocks and kicks, drilled with good form.',
    tracks: ['kicks'],
    groups: [
      {
        title: 'Kicks',
        ids: [
          'fire.front-kick',
          'fire.roundhouse-kick',
          'fire.side-kick',
          'fire.back-kick',
          'fire.hook-kick',
          'fire.axe-kick',
          'fire.crescent-kick',
          'fire.knee-strike',
          'fire.spin-turn-drill',
          'fire.kick-combo',
          'fire.kick-flip-foundations',
        ],
      },
      {
        title: 'Strikes and blocks',
        ids: [
          'fire.jab-cross',
          'fire.hook-uppercut',
          'fire.elbow-strikes',
          'fire.block-drill',
          'fire.parry-slip',
          'earth.stance-transitions',
          'fire.combo-flow',
          'fire.shadow-strikes',
          'fire.mirror-guard-check',
          'heart.film-and-watch',
        ],
      },
    ],
  },
  {
    // The id stays 'staff' because stored profiles name it; the pack is
    // every flow prop now. Practice only lists the props you have.
    id: 'staff',
    name: 'Flow arts',
    detail:
      'Staff, poi, hoop and other props. Spins, weaves and flow. No fighting.',
    // One group per prop, each the prop's whole path; Practice shows only
    // the props you have.
    groups: [
      ...DISCIPLINES.filter(d => d.pack === 'staff').map(d => ({
        title: d.name,
        ids: d.ids,
        discipline: d.id,
      })),
      {
        title: 'Any prop',
        ids: [
          'water.flow-toy-round',
          'water.mirror-plane-check',
          'heart.film-and-watch',
        ],
      },
    ],
  },
  {
    id: 'yoga-taichi',
    name: 'Yoga and tai chi',
    detail: 'Poses you hold, and slow flowing movement.',
    tracks: ['flow'],
    groups: [
      {
        title: 'Yoga and tai chi',
        ids: [
          'water.sun-salutation',
          'water.down-dog-cobra',
          'earth.warrior-flow',
          'earth.chair-pose',
          'earth.tree-pose',
          'earth.crow-progression',
          'water.cloud-hands',
          'water.brush-knee',
          'water.grasp-sparrows-tail',
          'water.tai-chi-walk',
          'heart.standing-post',
        ],
      },
    ],
  },
  {
    id: 'jumps',
    name: 'Jumps',
    detail: 'Jumping and landing safely. Loud, and hard on floors.',
    groups: [
      {
        title: 'Jumps',
        ids: [
          'fire.tuck-jump',
          'fire.skater-bound',
          'fire.pogo-hops',
          'fire.broad-jump',
          'fire.vertical-jump',
          'fire.jump-squat',
        ],
      },
    ],
  },
  {
    id: 'looks',
    name: 'Face and skin',
    detail: 'Drills for a puffy face and neck, and for water retention.',
    groups: [
      {
        title: 'Face and neck',
        ids: [
          'water.neck-drainage',
          'water.face-drainage',
          'water.under-eye-press',
          'water.jaw-release',
          'water.gua-sha',
          'water.scalp-massage',
          'water.cold-face-rinse',
        ],
      },
      {
        // It is not fat, it is fluid: a pound of fat is three and a half
        // thousand calories, a pound of water is a salty dinner.
        title: 'Water retention',
        ids: [
          'water.calf-pumps',
          'water.legs-up-pump',
          'water.contrast-rinse',
          'water.salt-check',
          'heart.read-the-trend',
        ],
      },
      // Sunscreen, sleep and protein are NOT here on purpose. They are
      // the highest-value things in this whole area and they are good
      // for everybody — the Monk, the Parent, somebody six weeks back
      // from an injury. A drill owned by a pack is a drill only that
      // pack's owners ever see, so putting them here would have hidden
      // the dull effective ones behind an opt-in about appearance and
      // left the face massage on show. They are unowned, which in this
      // library means everyone gets them.
    ],
  },
  {
    id: 'runs',
    name: 'Running',
    detail: 'Easy runs, intervals and hills, outside.',
    groups: [],
    extras: [
      'fire.zone2-run',
      'fire.interval-run',
      'fire.tempo-run',
      'fire.backyard-strides',
      'fire.block-loop',
      'fire.hill-sprints',
      // The graded distances belong to both: they are the tests, and they
      // are also just runs. Whoever carries either pack can do them.
      'fire.run-1.5',
      'fire.run-2mi',
      'fire.run-3mi',
    ],
  },
  {
    id: 'military-tests',
    name: 'Military tests',
    detail:
      'Air Force, Space Force and Marine fitness tests, graded on unofficial copies of their score charts.',
    groups: [],
    extras: [
      'fire.pushups',
      'fire.situps',
      'earth.plank-test',
      'earth.cft-brick-lifts',
      'fire.pullup-test',
      'fire.cft-sprint',
      'fire.cft-maneuver',
      'fire.run-1.5',
      'fire.run-2mi',
      'fire.run-3mi',
    ],
  },
];

const BY_ID = new Map(PACKS.map(pack => [pack.id, pack]));

export const packById = (id: PackId): Pack | undefined => BY_ID.get(id);

/** Every drill a pack owns, taught or not. */
export function drillsOf(pack: Pack): readonly string[] {
  return [...pack.groups.flatMap(g => [...g.ids]), ...(pack.extras ?? [])];
}

/** drill id → the packs that own it. A drill may be in more than one. */
const OWNERS: ReadonlyMap<string, PackId[]> = (() => {
  const out = new Map<string, PackId[]>();
  for (const pack of PACKS) {
    for (const id of drillsOf(pack)) {
      out.set(id, [...(out.get(id) ?? []), pack.id]);
    }
  }
  return out;
})();

/**
 * Whether this drill exists for someone carrying `packs`. A drill no pack
 * owns is base, and always exists — that is the whole rule.
 */
export function inScope(drillId: string, packs: readonly PackId[]): boolean {
  const owners = OWNERS.get(drillId);
  return owners === undefined || owners.some(id => packs.includes(id));
}

/** The curriculum these packs teach, in pack order. */
export function groupsFor(packs: readonly PackId[]): PackGroup[] {
  return PACKS.filter(p => packs.includes(p.id)).flatMap(p => [...p.groups]);
}

/** Daily Sets tracks these packs turn on. */
export function tracksFor(packs: readonly PackId[]): TrackId[] {
  return PACKS.filter(p => packs.includes(p.id)).flatMap(p => [
    ...(p.tracks ?? []),
  ]);
}

/** Drills these packs bring, for the "+N drills" line in the picker. */
export function drillCount(id: PackId): number {
  const pack = BY_ID.get(id);
  return pack ? drillsOf(pack).length : 0;
}

/** Everything the author has on, which is everything. */
export const ALL_PACKS: readonly PackId[] = PACKS.map(p => p.id);

const LIBRARY = new Map(EXERCISE_LIBRARY.map(e => [e.id, e]));

/** Drills in scope for these packs, before the room has its say. */
export function scopedDrills(packs: readonly PackId[]): Exercise[] {
  return EXERCISE_LIBRARY.filter(drill => inScope(drill.id, packs));
}

export const packDrill = (id: string): Exercise | undefined => LIBRARY.get(id);
