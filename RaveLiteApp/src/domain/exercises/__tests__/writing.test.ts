import {EXERCISE_LIBRARY} from '../library';

/**
 * Guards for drill text, from CONTRIBUTING › Writing app text.
 *
 * An earlier plain-words pass replaced em dashes with semicolons, and a
 * third of the cues ended up joining two sentences with one. These tests
 * keep that from coming back: two ideas are two sentences, or one sentence
 * joined with "and", "then" or "so".
 */

type Field = 'name' | 'purpose' | 'dose' | 'cue';

const fields = (): Array<{id: string; field: Field; text: string}> =>
  EXERCISE_LIBRARY.flatMap(ex => [
    {id: ex.id, field: 'name' as Field, text: ex.name},
    {id: ex.id, field: 'purpose' as Field, text: ex.purpose},
    {id: ex.id, field: 'dose' as Field, text: ex.dose},
    ...(ex.cues ?? []).map(text => ({id: ex.id, field: 'cue' as Field, text})),
  ]);

const offenders = (pattern: RegExp) =>
  fields()
    .filter(f => pattern.test(f.text))
    .map(f => `${f.id} ${f.field}: ${f.text}`);

describe('drill text', () => {
  it('never joins two sentences with a semicolon', () => {
    expect(offenders(/;/)).toEqual([]);
  });

  it('has no em dashes', () => {
    expect(offenders(/—/)).toEqual([]);
  });

  it('has no middle dots', () => {
    expect(offenders(/·/)).toEqual([]);
  });

  it('gives every drill a one-sentence purpose', () => {
    const long = EXERCISE_LIBRARY.filter(
      ex => (ex.purpose.trim().match(/[.!?](\s|$)/g) ?? []).length > 1,
    ).map(ex => `${ex.id}: ${ex.purpose}`);
    expect(long).toEqual([]);
  });

  it('gives every drill its own name', () => {
    const seen = new Map<string, string>();
    const clashes: string[] = [];
    for (const ex of EXERCISE_LIBRARY) {
      const key = ex.name.toLowerCase();
      const other = seen.get(key);
      if (other) {
        clashes.push(`${ex.name}: ${other} and ${ex.id}`);
      } else {
        seen.set(key, ex.id);
      }
    }
    expect(clashes).toEqual([]);
  });
});
