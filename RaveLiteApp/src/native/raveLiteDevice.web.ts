/**
 * The web build's version of `raveLiteDevice.ts`: the same exports, done
 * with browser APIs. Webpack picks this file for the web build. Metro and
 * Jest never read it.
 *
 * - Chime sounds play through Web Audio. Browsers, Safari above all, only
 *   allow sound after a tap, so the first tap anywhere unlocks it.
 * - Export downloads a file, and restore reads one through a file picker.
 * - Location comes from the browser and is rounded to about 10 km before
 *   anything else sees it.
 * - Alarm volume, Do Not Disturb and screen brightness cannot be read or
 *   set from a web page, so those resolve to "unknown".
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import type {ElementId} from '../theme/elements';

export interface CoarseLocation {
  latitude: number;
  longitude: number;
  place?: string;
}

export const INTERRUPTION_FILTER_ALL = 1;
export const RINGER_MODE_NORMAL = 2;

const g = globalThis as any;

// ---- Sound -------------------------------------------------------------

let audio: any = null;
const buffers = new Map<string, Promise<any>>();

function context(): any {
  if (!audio) {
    const Ctor = g.AudioContext || g.webkitAudioContext;
    if (!Ctor) {
      return null;
    }
    audio = new Ctor();
  }
  return audio;
}

function unlockOnFirstTap(): void {
  const doc = g.document;
  if (!doc) {
    return;
  }
  const unlock = () => {
    const ctx = context();
    if (ctx && ctx.state !== 'running') {
      ctx.resume().catch(() => undefined);
    }
    // A silent buffer played inside the tap is what Safari needs.
    if (ctx) {
      const source = ctx.createBufferSource();
      source.buffer = ctx.createBuffer(1, 1, 22050);
      source.connect(ctx.destination);
      source.start(0);
    }
  };
  doc.addEventListener('pointerdown', unlock, {passive: true});
  doc.addEventListener('keydown', unlock);
}
unlockOnFirstTap();

function load(element: string): Promise<any> {
  let pending = buffers.get(element);
  if (!pending) {
    const ctx = context();
    pending = fetch(`/sounds/cue_${element}.wav`)
      .then(r => r.arrayBuffer())
      .then(
        data =>
          new Promise((resolve, reject) =>
            ctx.decodeAudioData(data, resolve, reject),
          ),
      );
    pending.catch(() => buffers.delete(element));
    buffers.set(element, pending);
  }
  return pending;
}

export function hasDeviceModule(): boolean {
  return context() != null;
}

/** Play an element's chime. Resolves true only if it played. */
export async function playCue(
  element: ElementId,
  volume01: number,
): Promise<boolean> {
  const ctx = context();
  if (!ctx) {
    return false;
  }
  try {
    if (ctx.state !== 'running') {
      await ctx.resume();
    }
    if (ctx.state !== 'running') {
      return false;
    }
    const buffer = await load(element);
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    gain.gain.value = Math.max(0, Math.min(1, volume01));
    source.buffer = buffer;
    source.connect(gain);
    gain.connect(ctx.destination);
    source.start(0);
    return true;
  } catch {
    return false;
  }
}

// ---- Things a web page cannot read ------------------------------------

export async function getAlarmVolume(): Promise<{
  current: number;
  max: number;
} | null> {
  return null;
}

export async function setWindowBrightness(_level: number): Promise<boolean> {
  return false;
}

export async function getInterruptionFilter(): Promise<number | null> {
  return null;
}

export async function getRingerMode(): Promise<number | null> {
  return null;
}

// ---- Location ----------------------------------------------------------

export async function isLocationEnabled(): Promise<boolean> {
  return true;
}

const round = (n: number) => Math.round(n * 10) / 10;

export function getCoarseLocation(): Promise<CoarseLocation | null> {
  const geo = g.navigator?.geolocation;
  if (!geo) {
    return Promise.resolve(null);
  }
  return new Promise(resolve => {
    geo.getCurrentPosition(
      (pos: any) =>
        resolve({
          latitude: round(pos.coords.latitude),
          longitude: round(pos.coords.longitude),
        }),
      () => resolve(null),
      {enableHighAccuracy: false, timeout: 20000, maximumAge: 600000},
    );
  });
}

// ---- Export and restore ------------------------------------------------

export type PickerResult =
  | {ok: true; value: string}
  | {ok: false; why: 'cancelled' | 'unsupported' | string};

export async function saveExport(
  filename: string,
  text: string,
): Promise<PickerResult> {
  const doc = g.document;
  if (!doc || !g.URL?.createObjectURL) {
    return {ok: false, why: 'unsupported'};
  }
  try {
    const blob = new g.Blob([text], {type: 'application/json'});
    const url = g.URL.createObjectURL(blob);
    const a = doc.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    doc.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => g.URL.revokeObjectURL(url), 60_000);
    return {ok: true, value: filename};
  } catch (e) {
    return {ok: false, why: (e as Error)?.message ?? 'unsupported'};
  }
}

export async function shareExport(
  filename: string,
  text: string,
): Promise<boolean> {
  const nav = g.navigator;
  if (!nav?.share || !g.File) {
    return false;
  }
  try {
    const file = new g.File([text], filename, {type: 'application/json'});
    if (nav.canShare && !nav.canShare({files: [file]})) {
      return false;
    }
    await nav.share({files: [file], title: filename});
    return true;
  } catch {
    return false;
  }
}

export function readExport(): Promise<PickerResult> {
  const doc = g.document;
  if (!doc) {
    return Promise.resolve({ok: false, why: 'unsupported'});
  }
  return new Promise(resolve => {
    let settled = false;
    const done = (result: PickerResult) => {
      if (!settled) {
        settled = true;
        input.remove();
        resolve(result);
      }
    };
    const input = doc.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json,text/plain';
    input.style.display = 'none';
    input.addEventListener('change', () => {
      const file = input.files?.[0];
      if (!file) {
        done({ok: false, why: 'cancelled'});
        return;
      }
      file
        .text()
        .then((value: string) => done({ok: true, value}))
        .catch((e: Error) => done({ok: false, why: e?.message ?? 'unread'}));
    });
    input.addEventListener('cancel', () => done({ok: false, why: 'cancelled'}));
    doc.body.appendChild(input);
    input.click();
  });
}

export async function restartApp(): Promise<boolean> {
  g.location?.reload();
  return true;
}

// ---- Locale, device and clipboard -------------------------------------

export async function getLocale(): Promise<{
  language: string;
  country: string;
  is24Hour?: boolean;
} | null> {
  const tag: string = g.navigator?.language ?? '';
  if (!tag) {
    return null;
  }
  const [language = '', country = ''] = tag.split('-');
  let is24Hour: boolean | undefined;
  try {
    // hourCycle is missing from older TypeScript lib types.
    const options = new Intl.DateTimeFormat(undefined, {
      hour: 'numeric',
    }).resolvedOptions() as {hourCycle?: string};
    const cycle = options.hourCycle;
    is24Hour = cycle === 'h23' || cycle === 'h24';
  } catch {
    is24Hour = undefined;
  }
  return {
    language: language.toLowerCase(),
    country: country.toUpperCase(),
    is24Hour,
  };
}

export interface DeviceInfo {
  appVersion?: string;
  appBuild?: number;
  manufacturer: string;
  brand: string;
  model: string;
  release: string;
  sdk: number;
  abi: string;
  is64Bit: boolean;
  skin: string;
  build: string;
  lowRam: boolean;
  standbyBucket: number;
  backgroundRestricted: boolean;
}

export async function getDeviceInfo(): Promise<DeviceInfo | null> {
  const ua: string = g.navigator?.userAgent ?? '';
  const model = /iPhone/.test(ua)
    ? 'iPhone'
    : /iPad/.test(ua)
    ? 'iPad'
    : /Android/.test(ua)
    ? 'Android phone'
    : /Mac/.test(ua)
    ? 'Mac'
    : /Windows/.test(ua)
    ? 'Windows PC'
    : 'Browser';
  return {
    appVersion: process.env.RAVELITE_VERSION
      ? `${process.env.RAVELITE_VERSION} (web)`
      : 'web',
    appBuild: Number(process.env.RAVELITE_BUILD) || undefined,
    manufacturer: 'Web',
    brand: 'Web',
    model,
    release: '',
    sdk: 0,
    abi: '',
    is64Bit: false,
    skin: '',
    build: ua,
    lowRam: false,
    standbyBucket: 0,
    backgroundRestricted: false,
  };
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (g.navigator?.clipboard?.writeText) {
      await g.navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the old way.
  }
  const doc = g.document;
  if (!doc) {
    return false;
  }
  try {
    const area = doc.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    doc.body.appendChild(area);
    area.select();
    const ok = doc.execCommand('copy');
    area.remove();
    return Boolean(ok);
  } catch {
    return false;
  }
}
