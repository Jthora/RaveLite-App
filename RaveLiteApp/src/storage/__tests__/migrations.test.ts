import {DEFAULT_PLAN} from '../../domain/reminders/defaultPlan';
import type {Plan} from '../../domain/reminders/types';
import {store} from '../index';
import {CURRENT_SCHEMA_VERSION, KEYS} from '../keys';
import {
  V3_DEFAULT_PLAN,
  V4_DEFAULT_PLAN,
  V5_DEFAULT_PLAN,
  V6_DEFAULT_PLAN,
  runMigrations,
  withRenamedLabels,
} from '../migrations';
import {DEFAULT_ACTIVE_HOURS} from '../../domain/ambient/types';
import {
  __resetProfileCache,
  loadProfile,
  needsSetup,
} from '../../domain/profile/repository';
import {AUTHOR_FACTS, usableDrills} from '../../domain/profile/kit';
import {getRespectDnd, setRespectDnd} from '../../domain/ambient/cueVolume';

const NOW = 1_700_000_000_000;

/** A saved plan from before rounds: still has a desk-hours cadence. */
const OLD_PLAN: Plan = {
  ...DEFAULT_PLAN,
  windows: [
    {
      id: 'desk-hours',
      label: 'Desk Hours',
      startTime: '09:00',
      endTime: '17:00',
      daysOfWeek: [1, 2, 3, 4, 5],
      slots: [{element: 'air', everyMinutes: 30}],
    },
    ...DEFAULT_PLAN.windows,
  ],
};

const json = (key: string) => JSON.parse(store.getString(key)!);

beforeEach(() => store.clearAll());

describe('runMigrations', () => {
  it('only records the version on a fresh install', () => {
    runMigrations(NOW);
    expect(store.getNumber(KEYS.schemaVersion)).toBe(CURRENT_SCHEMA_VERSION);
    expect(store.getString(KEYS.planCurrent)).toBeUndefined();
    // Nor a profile: one stored before setup asks is the reason setup
    // never showed on a fresh install.
    expect(store.getString(KEYS.profile)).toBeUndefined();
    __resetProfileCache();
    expect(needsSetup()).toBe(true);
    expect(store.getString(KEYS.planBackupV1)).toBeUndefined();
  });

  it('keeps an older plan as a backup and installs the new default', () => {
    store.set(KEYS.schemaVersion, 1);
    const raw = JSON.stringify(OLD_PLAN);
    store.set(KEYS.planCurrent, raw);
    runMigrations(NOW);
    expect(store.getString(KEYS.planBackupV1)).toBe(raw);
    expect(json(KEYS.planCurrent)).toEqual(DEFAULT_PLAN);
    expect(store.getNumber(KEYS.planReplacedAt)).toBe(NOW);
    expect(store.getNumber(KEYS.schemaVersion)).toBe(CURRENT_SCHEMA_VERSION);
  });

  it('leaves a plan that already matches the default alone', () => {
    store.set(KEYS.schemaVersion, 1);
    store.set(KEYS.planCurrent, JSON.stringify(DEFAULT_PLAN));
    runMigrations(NOW);
    expect(store.getString(KEYS.planBackupV1)).toBeUndefined();
    expect(store.getNumber(KEYS.planReplacedAt)).toBeUndefined();
  });

  it('drops the Daily Sets day window but keeps the program', () => {
    store.set(KEYS.schemaVersion, 1);
    const tracks = {push: {enabled: true, rung: 2, testMax: 14}};
    store.set(
      KEYS.programState,
      JSON.stringify({
        version: 1,
        startDay: '2026-09-01',
        dayStart: '09:00',
        dayEnd: '21:00',
        tracks,
      }),
    );
    runMigrations(NOW);
    expect(json(KEYS.programState)).toEqual({
      version: 1,
      startDay: '2026-09-01',
      tracks,
    });
  });

  it('is safe to run again after an interrupted run', () => {
    store.set(KEYS.schemaVersion, 1);
    store.set(KEYS.planCurrent, JSON.stringify(OLD_PLAN));
    runMigrations(NOW);
    store.set(KEYS.schemaVersion, 1);
    runMigrations(NOW + 1);
    expect(json(KEYS.planBackupV1)).toEqual(OLD_PLAN);
    expect(json(KEYS.planCurrent)).toEqual(DEFAULT_PLAN);
  });

  it('leaves data from a newer app version untouched', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    store.set(KEYS.schemaVersion, 99);
    store.set(KEYS.planCurrent, JSON.stringify(OLD_PLAN));
    runMigrations(NOW);
    expect(json(KEYS.planCurrent)).toEqual(OLD_PLAN);
    warn.mockRestore();
  });
});

describe('v3', () => {
  it('forgets the sub-tab each element was left on', () => {
    const key = KEYS.setting('shell.subTabByElement');
    store.set(KEYS.schemaVersion, 2);
    store.set(key, JSON.stringify({fire: 'train', air: 'history'}));
    store.set(KEYS.planCurrent, JSON.stringify({windows: []}));
    runMigrations(NOW);
    expect(store.getString(key)).toBeUndefined();
    // v2 already ran: the saved plan is left alone.
    expect(store.getString(KEYS.planBackupV1)).toBeUndefined();
    expect(store.getNumber(KEYS.schemaVersion)).toBe(CURRENT_SCHEMA_VERSION);
  });
});

describe('v4', () => {
  it('moves an untouched My day and plan to the morning', () => {
    store.set(KEYS.schemaVersion, 3);
    store.set(
      KEYS.activeHours,
      JSON.stringify({start: '09:00', end: '22:00', daysMask: 0b1111111}),
    );
    store.set(KEYS.planCurrent, JSON.stringify(V3_DEFAULT_PLAN));
    runMigrations(NOW);
    expect(json(KEYS.activeHours)).toEqual(DEFAULT_ACTIVE_HOURS);
    expect(json(KEYS.activeHours).start).toBe('05:00');
    expect(json(KEYS.planCurrent)).toEqual(DEFAULT_PLAN);
    expect(store.getString(KEYS.planBackupV1)).toBeUndefined();
  });

  it('leaves a My day or plan the operator changed', () => {
    store.set(KEYS.schemaVersion, 3);
    const hours = {start: '07:00', end: '23:00', daysMask: 0b0011111};
    const plan = {
      ...V3_DEFAULT_PLAN,
      windows: V3_DEFAULT_PLAN.windows.slice(1),
    };
    store.set(KEYS.activeHours, JSON.stringify(hours));
    store.set(KEYS.planCurrent, JSON.stringify(plan));
    runMigrations(NOW);
    expect(json(KEYS.activeHours)).toEqual(hours);
    // Only v14's new window names reach it.
    expect(json(KEYS.planCurrent)).toEqual(withRenamedLabels(plan));
  });
});

describe('v5', () => {
  it('gives an untouched v4 plan the Core check-ins', () => {
    store.set(KEYS.schemaVersion, 4);
    store.set(KEYS.planCurrent, JSON.stringify(V4_DEFAULT_PLAN));
    runMigrations(NOW);
    expect(json(KEYS.planCurrent)).toEqual(DEFAULT_PLAN);
    expect(
      json(KEYS.planCurrent).windows.map((w: {id: string}) => w.id),
    ).toContain('morning-intent');
  });
});

describe('v6', () => {
  it('ends an untouched My day at 21:00 and moves the Evening Review inside it', () => {
    store.set(KEYS.schemaVersion, 5);
    store.set(
      KEYS.activeHours,
      JSON.stringify({start: '05:00', end: '22:00', daysMask: 0b1111111}),
    );
    store.set(KEYS.planCurrent, JSON.stringify(V5_DEFAULT_PLAN));
    runMigrations(NOW);
    expect(json(KEYS.activeHours)).toEqual(DEFAULT_ACTIVE_HOURS);
    expect(json(KEYS.planCurrent)).toEqual(DEFAULT_PLAN);
  });

  it('leaves a My day the operator set', () => {
    const mine = {start: '06:00', end: '22:00', daysMask: 0b1111111};
    store.set(KEYS.schemaVersion, 5);
    store.set(KEYS.activeHours, JSON.stringify(mine));
    runMigrations(NOW);
    expect(json(KEYS.activeHours)).toEqual(mine);
  });
});

describe('v7', () => {
  it('gives an untouched v6 plan the morning blocks', () => {
    store.set(KEYS.schemaVersion, 6);
    store.set(KEYS.planCurrent, JSON.stringify(V6_DEFAULT_PLAN));
    runMigrations(NOW);
    expect(json(KEYS.planCurrent)).toEqual(DEFAULT_PLAN);
    expect(store.getNumber(KEYS.schemaVersion)).toBe(CURRENT_SCHEMA_VERSION);
  });

  it('leaves a plan the operator changed', () => {
    const mine = {...V6_DEFAULT_PLAN, name: 'Mine'};
    store.set(KEYS.schemaVersion, 6);
    store.set(KEYS.planCurrent, JSON.stringify(mine));
    runMigrations(NOW);
    // Only v14's new window names reach it.
    expect(json(KEYS.planCurrent)).toEqual(withRenamedLabels(mine));
  });
});

describe('v8', () => {
  it("writes the author's kit into an install that has trained", () => {
    store.set(KEYS.schemaVersion, 7);
    store.set(
      KEYS.trainingEntries,
      JSON.stringify([{id: 'e1', at: NOW, kindId: 'builtin.run-2mi'}]),
    );
    runMigrations(NOW);
    __resetProfileCache();
    expect(loadProfile().facts).toEqual(AUTHOR_FACTS);
    expect(needsSetup()).toBe(false);
  });
});

describe('v10', () => {
  /** The author's profile as a phone held it on 20 Sep 2026. */
  const FLAT = {
    version: 1,
    facts: {
      kit: [
        'floor',
        'mat',
        'wall',
        'chair',
        'stairs',
        'hangPoint',
        'bricks',
        'staff',
        'ball',
        'yard',
        'streets',
      ],
      noise: 'free',
      corrections: ['UCS', 'APT', 'Hourglass'],
    },
    mode: {id: 'travelling', startedAt: NOW, kit: ['floor', 'hangPoint']},
  };

  it('turns a flat kit into places, and keeps every drill', () => {
    store.set(KEYS.schemaVersion, 8);
    store.set(KEYS.profile, JSON.stringify(FLAT));
    runMigrations(NOW);
    const profile = json(KEYS.profile);
    const kinds = profile.facts.places.map((p: {kind: string}) => p.kind);
    expect(kinds).toEqual(['room', 'yard', 'porch', 'streets']);
    // What you carry stays on you.
    expect(profile.facts.kit).toEqual(['bricks', 'staff', 'ball']);
    // The old hang point is both heights, as it behaved.
    const porch = profile.facts.places[2];
    expect(porch.kit).toEqual(['hangLow', 'hangHigh']);
    // And the same program comes out of it as out of the author's facts.
    const ids = (f: typeof AUTHOR_FACTS) =>
      usableDrills(f)
        .map(d => d.id)
        .sort();
    expect(ids(profile.facts)).toEqual(ids(AUTHOR_FACTS));
    // A travelling room keeps its flat list, renamed.
    expect(profile.mode.kit).toEqual(['floor', 'hangLow', 'hangHigh']);
  });

  it('reaches a phone that ran the hang split as v9', () => {
    store.set(KEYS.schemaVersion, 9);
    store.set(
      KEYS.profile,
      JSON.stringify({
        ...FLAT,
        facts: {
          ...FLAT.facts,
          kit: [
            ...FLAT.facts.kit.filter(k => k !== 'hangPoint'),
            'hangLow',
            'hangHigh',
            'doorway',
            'table',
          ],
        },
      }),
    );
    runMigrations(NOW);
    const facts = json(KEYS.profile).facts;
    expect(facts.places.map((p: {kind: string}) => p.kind)).toEqual([
      'room',
      'yard',
      'porch',
      'streets',
    ]);
    expect(facts.places[3].kit).toEqual(['streets', 'kerb', 'hill']);
  });

  it('leaves a profile that already has places alone', () => {
    const placed = {version: 1, facts: AUTHOR_FACTS};
    store.set(KEYS.schemaVersion, 8);
    store.set(KEYS.profile, JSON.stringify(placed));
    runMigrations(NOW);
    expect(json(KEYS.profile)).toEqual(placed);
  });
});

describe('v11', () => {
  it('keeps a phone in use on the alarm route', () => {
    store.set(KEYS.schemaVersion, 10);
    store.set(KEYS.profile, JSON.stringify({version: 1, facts: AUTHOR_FACTS}));
    runMigrations(NOW);
    expect(getRespectDnd()).toBe(false);
  });

  it('lets a new install follow the phone', () => {
    runMigrations(NOW);
    expect(getRespectDnd()).toBe(true);
  });

  it('keeps a choice somebody made', () => {
    store.set(KEYS.schemaVersion, 10);
    store.set(KEYS.profile, JSON.stringify({version: 1, facts: AUTHOR_FACTS}));
    setRespectDnd(true);
    runMigrations(NOW);
    expect(getRespectDnd()).toBe(true);
  });
});

describe('v13', () => {
  it('forgets gaps judged without knowing the backups', () => {
    store.set(KEYS.schemaVersion, 12);
    store.set(KEYS.ambientGaps, JSON.stringify([{from: 1, to: NOW}]));
    store.set(KEYS.programExcused, JSON.stringify({'2026-09-22': {push: 40}}));
    runMigrations(NOW);
    expect(store.getString(KEYS.ambientGaps)).toBeUndefined();
    expect(store.getString(KEYS.programExcused)).toBeUndefined();
  });
});

describe('v14', () => {
  /** A stored plan with the old default labels, and one somebody named. */
  const stored: Plan = {
    id: 'default',
    name: 'Operator Baseline',
    windows: [
      {
        id: 'hydration',
        label: 'Water Calls',
        startTime: '05:30',
        endTime: '20:00',
        daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
        slots: [{element: 'water', everyMinutes: 120}],
      },
      {
        id: 'fuel-lunch',
        label: 'Fuel Check — Lunch',
        startTime: '11:55',
        endTime: '11:56',
        daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
        slots: [{element: 'heart', everyMinutes: 1}],
      },
      {
        id: 'fuel-dinner',
        label: 'Fuel Check — Dinner',
        startTime: '19:05',
        endTime: '19:06',
        daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
        slots: [{element: 'heart', everyMinutes: 1}],
      },
      {
        id: 'w-mine',
        label: 'Water Calls at work',
        startTime: '09:00',
        endTime: '17:00',
        daysOfWeek: [1, 2, 3, 4, 5],
        slots: [{element: 'water', everyMinutes: 60}],
      },
    ],
  };

  it('renames a window still called by its old default name', () => {
    store.set(KEYS.schemaVersion, 13);
    store.set(KEYS.planCurrent, JSON.stringify(stored));
    runMigrations(NOW);
    const plan = json(KEYS.planCurrent) as Plan;
    expect(plan.windows.map(w => w.label)).toEqual([
      'Water',
      'Lunch check',
      'Dinner check',
      'Water Calls at work',
    ]);
    // Nothing else about the windows moves.
    expect(plan.windows.map(w => ({...w, label: ''}))).toEqual(
      stored.windows.map(w => ({...w, label: ''})),
    );
  });

  it('renames the backup plan the same way, and leaves a renamed plan alone', () => {
    store.set(KEYS.schemaVersion, 13);
    store.set(KEYS.planBackupV1, JSON.stringify(stored));
    const mine = JSON.stringify({
      ...stored,
      windows: [{...stored.windows[0], label: 'Drink'}],
    });
    store.set(KEYS.planCurrent, mine);
    runMigrations(NOW);
    expect(store.getString(KEYS.planCurrent)).toBe(mine);
    expect((json(KEYS.planBackupV1) as Plan).windows.map(w => w.label)).toEqual(
      ['Water', 'Lunch check', 'Dinner check', 'Water Calls at work'],
    );
  });

  it('brings an untouched old default up to the default plan', () => {
    store.set(KEYS.schemaVersion, 13);
    const old = {
      ...DEFAULT_PLAN,
      windows: DEFAULT_PLAN.windows.map(w =>
        w.id === 'hydration' ? {...w, label: 'Water Calls'} : w,
      ),
    };
    store.set(KEYS.planCurrent, JSON.stringify(old));
    runMigrations(NOW);
    expect(store.getString(KEYS.planCurrent)).toBe(
      JSON.stringify(DEFAULT_PLAN),
    );
  });
});

describe('v12', () => {
  it('forgets a gap read from the stale key, and what it excused', () => {
    store.set(KEYS.schemaVersion, 11);
    store.set(KEYS.ambientLastSeenAt, NOW - 20 * 86_400_000);
    store.set(KEYS.ambientGaps, JSON.stringify([{from: 1, to: NOW}]));
    store.set(KEYS.programExcused, JSON.stringify({'2026-09-21': {push: 40}}));
    runMigrations(NOW);
    expect(store.getNumber(KEYS.ambientLastSeenAt)).toBeUndefined();
    expect(store.getString(KEYS.ambientGaps)).toBeUndefined();
    expect(store.getString(KEYS.programExcused)).toBeUndefined();
  });
});

it('does not leave the old profile cached once it has migrated it', () => {
  // Read before migrating — as a background notification handler can —
  // and the session used to keep the flat kit, and an unknown hangPoint,
  // until the app was restarted.
  store.set(KEYS.schemaVersion, 8);
  store.set(
    KEYS.profile,
    JSON.stringify({
      version: 1,
      facts: {kit: ['floor', 'streets'], noise: 'normal', corrections: []},
    }),
  );
  __resetProfileCache();
  expect(loadProfile().facts.places).toBeUndefined();
  runMigrations(NOW);
  expect(loadProfile().facts.places?.map(p => p.kind)).toEqual([
    'room',
    'streets',
  ]);
});
