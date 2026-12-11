/**
 * Toggle row of focus-area pills for filtering drills.
 *
 * Empty selection means "no filter — show all". A "MY POSTURE PROBLEMS"
 * pill at the head of the row turns on the corrections this person marked
 * (Settings › You) — only theirs, and only when they marked any.
 *
 * Used by an element's Library sheet (focus areas saved per element).
 */
import React from 'react';
import {Pressable, ScrollView, StyleSheet, Text} from 'react-native';
import type {Target} from '../domain/exercises/types';
import {targetName} from '../domain/exercises/targetNames';
import {palette, radius, spacing} from '../theme';

/** Focus areas offered as pills — corrections first, then training
 *  goals, then daily-care calls. Order matters — these render in this
 *  order in the strip. PFT-* tags are not offered here. */
export const FOCUS_TARGETS: ReadonlyArray<Target> = [
  'UCS',
  'Hourglass',
  'APT',
  'Core',
  'Strength',
  'Conditioning',
  'Grip',
  'Agility',
  'Mobility',
  'Breath',
  'Coordination',
  'Flow',
  'Presence',
  'Hydration',
  'Fuel',
  'NoFloor',
];

interface Props {
  active: ReadonlyArray<Target>;
  onChange: (next: Target[]) => void;
  /** Element accent — drives active pill color. */
  color: string;
  /** The corrections this person marked; the preset pill turns them on. */
  corrections: ReadonlyArray<Target>;
}

export function TargetFilterStrip({
  active,
  onChange,
  color,
  corrections: CORRECTIONS_PRESET,
}: Props) {
  const allCorrectionsOn =
    CORRECTIONS_PRESET.length > 0 &&
    CORRECTIONS_PRESET.every(t => active.includes(t));

  const toggle = (t: Target) => {
    if (active.includes(t)) {
      onChange(active.filter(x => x !== t));
    } else {
      onChange([...active, t]);
    }
  };

  const togglePreset = () => {
    if (allCorrectionsOn) {
      onChange(active.filter(t => !CORRECTIONS_PRESET.includes(t)));
    } else {
      const without = active.filter(t => !CORRECTIONS_PRESET.includes(t));
      onChange([...without, ...CORRECTIONS_PRESET]);
    }
  };

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.strip}
      contentContainerStyle={styles.row}>
      {CORRECTIONS_PRESET.length > 0 ? (
        <Pill
          label="⌖  MY POSTURE PROBLEMS"
          active={allCorrectionsOn}
          onPress={togglePreset}
          color={color}
          accent
        />
      ) : null}
      {FOCUS_TARGETS.map(t => (
        <Pill
          key={t}
          label={targetName(t)}
          active={active.includes(t)}
          onPress={() => toggle(t)}
          color={color}
        />
      ))}
    </ScrollView>
  );
}

interface PillProps {
  label: string;
  active: boolean;
  onPress: () => void;
  color: string;
  accent?: boolean;
}

function Pill({label, active, onPress, color, accent}: PillProps) {
  return (
    <Pressable
      onPress={onPress}
      // Pills are ~28 dp tall; the slop brings the touch target to 48 dp.
      hitSlop={{top: 10, bottom: 10}}
      accessibilityRole="button"
      accessibilityState={{selected: active}}
      style={({pressed}) => [
        styles.pill,
        active && {backgroundColor: color, borderColor: color},
        accent && !active && {borderColor: color, borderStyle: 'dashed'},
        {opacity: pressed ? 0.7 : 1},
      ]}>
      <Text
        style={[
          styles.pillText,
          {
            color: active ? palette.bg : accent ? color : palette.textDim,
          },
        ]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  /** Both callers sit in a body padded by spacing.lg. Bleed out to that
      edge so the first pill lines up with the section title and pills
      scroll off the page edge rather than being cut mid-card. */
  strip: {
    marginHorizontal: -spacing.lg,
  },
  row: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
    flexDirection: 'row',
  },
  pill: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: 'transparent',
  },
  pillText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
});
