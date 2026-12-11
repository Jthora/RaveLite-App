/**
 * Elemental identity — the metaphysical spine of RaveLite.
 *
 * Five elements. Four classical (Fire, Air, Earth, Water) plus Heart as the
 * non-spectral integrator (magenta = the color that doesn't exist in the
 * visible spectrum, only in perception — the conductor).
 *
 * Every screen, badge, accent, notification, and progress bar pulls its
 * identity from this file. Single source of truth.
 */

export type ElementId = 'fire' | 'air' | 'earth' | 'water' | 'heart';

/**
 * Element marks drawn as SVG on one grid, so they share a size, a center
 * and a line weight (see `components/icons/elementMarks`).
 */
export type GlyphIconId =
  | 'fire'
  | 'air'
  | 'earth'
  | 'water'
  | 'core'
  | 'heart'
  | 'star5'
  | 'star6'
  | 'commander';

export interface ElementIdentity {
  id: ElementId;
  /** Display name. */
  name: string;
  /** One-line domain — what training lives here. */
  domain: string;
  /** Alchemical glyph (unicode); also the text fallback for `icon`. */
  glyph: string;
  /** An SVG shape drawn in place of `glyph` wherever the UI can. */
  icon?: GlyphIconId;
  /** Emoji fallback if alchemical glyph fails to render. */
  emoji: string;
  /** Primary brand color for this element. */
  color: string;
  /** Soft tint of the brand color for backgrounds (0.12 alpha hex). */
  tint: string;
  /** Deep shade for active gradients / pressed states. */
  deep: string;
  /** Secondary accent for highlights / pulses. */
  accent: string;
}

export const ELEMENTS: Record<ElementId, ElementIdentity> = {
  fire: {
    id: 'fire',
    name: 'Fire',
    domain: 'Power & Conditioning',
    glyph: '\u{1F702}', // 🜂
    icon: 'fire',
    emoji: '🔥',
    color: '#FF3B2F',
    tint: '#FF3B2F1F',
    deep: '#B81E15',
    accent: '#FF8A3D',
  },
  air: {
    id: 'air',
    name: 'Air',
    domain: 'Breath & Posture',
    glyph: '\u{1F701}', // 🜁
    icon: 'air',
    emoji: '💨',
    color: '#FFD60A',
    tint: '#FFD60A1F',
    deep: '#B89500',
    accent: '#FFF275',
  },
  earth: {
    id: 'earth',
    name: 'Earth',
    domain: 'Legs, Hips & Trunk',
    glyph: '\u{1F703}', // 🜃
    icon: 'earth',
    emoji: '🌍',
    color: '#34C759',
    tint: '#34C7591F',
    deep: '#1F8A3C',
    accent: '#7CF59E',
  },
  water: {
    id: 'water',
    name: 'Water',
    domain: 'Flow & Fascia',
    glyph: '\u{1F704}', // 🜄
    icon: 'water',
    emoji: '💧',
    color: '#0A84FF',
    tint: '#0A84FF1F',
    deep: '#0A4FB8',
    accent: '#5DBBFF',
  },
  heart: {
    id: 'heart',
    name: 'Heart',
    domain: 'Focus & Routine',
    glyph: '\u2661', // ♡ — outline heart, text presentation
    icon: 'heart',
    emoji: '♦',
    color: '#FF2D9D',
    tint: '#FF2D9D1F',
    deep: '#B0186E',
    accent: '#C6FF00', // chartreuse — the heart pulse
  },
};

/** Tab bar order. Heart deliberately centered. */
export const ELEMENT_ORDER: ElementId[] = [
  'fire',
  'air',
  'heart',
  'earth',
  'water',
];

export const elementOf = (id: ElementId): ElementIdentity => ELEMENTS[id];
