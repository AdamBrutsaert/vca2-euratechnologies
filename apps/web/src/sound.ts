import { Command } from "@effect/ui";
import type { Html } from "@effect/ui/html";
import { Effect, Schema } from "effect";

/** The moments the app plays a sound for. */
export const SoundName = Schema.Literals([
  "right",
  "wrong",
  "finished",
  "dailyGoal",
  "achievement",
  "promotion",
  "lessonOpened",
  "mastered",
  "runMilestone",
]);
export type SoundName = typeof SoundName.Type;

const storageKey = "vca2.muted";

/** Whether the Learner muted sounds on this device. */
export const loadMuted = (storage: Storage = localStorage): boolean =>
  storage.getItem(storageKey) === "true";

/** One synthesised note: a pitch (gliding to `to` if given), from `at` seconds, for `duration` seconds. */
interface Note {
  readonly frequency: number;
  readonly to?: number;
  readonly at: number;
  readonly duration: number;
  readonly wave?: OscillatorType;
  readonly volume?: number;
}

const C5 = 523.25;
const E5 = 659.25;
const G5 = 783.99;
const C6 = 1046.5;
const E6 = 1318.51;
const G6 = 1567.98;
const C7 = 2093;
const G4 = 392;

const sounds: Record<SoundName, ReadonlyArray<Note>> = {
  // A quick bright step up.
  right: [
    { frequency: E5, at: 0, duration: 0.1, wave: "triangle" },
    { frequency: C6, at: 0.08, duration: 0.18, wave: "triangle" },
  ],
  // A low, sliding "bwoop": dramatic, not harsh.
  wrong: [
    { frequency: 260, to: 170, at: 0, duration: 0.18, wave: "square", volume: 0.07 },
    { frequency: 190, to: 110, at: 0.16, duration: 0.3, wave: "square", volume: 0.07 },
  ],
  // An arpeggio up to the octave.
  finished: [
    { frequency: C5, at: 0, duration: 0.14, wave: "triangle" },
    { frequency: E5, at: 0.11, duration: 0.14, wave: "triangle" },
    { frequency: G5, at: 0.22, duration: 0.14, wave: "triangle" },
    { frequency: C6, at: 0.33, duration: 0.4, wave: "triangle" },
  ],
  // A small fanfare ending on a held chord.
  dailyGoal: [
    { frequency: G4, at: 0, duration: 0.12, wave: "square", volume: 0.06 },
    { frequency: C5, at: 0.12, duration: 0.12, wave: "square", volume: 0.06 },
    { frequency: E5, at: 0.24, duration: 0.12, wave: "square", volume: 0.06 },
    { frequency: G5, at: 0.36, duration: 0.2, wave: "square", volume: 0.06 },
    { frequency: C6, at: 0.56, duration: 0.7, wave: "triangle" },
    { frequency: E6, at: 0.56, duration: 0.7, wave: "triangle", volume: 0.08 },
    { frequency: G5, at: 0.56, duration: 0.7, wave: "triangle", volume: 0.08 },
  ],
  // A sparkle running up to a bright held chord, an octave above the fanfare.
  achievement: [
    { frequency: G5, at: 0, duration: 0.08, wave: "triangle", volume: 0.08 },
    { frequency: C6, at: 0.07, duration: 0.08, wave: "triangle", volume: 0.08 },
    { frequency: E6, at: 0.14, duration: 0.08, wave: "triangle", volume: 0.08 },
    { frequency: G6, at: 0.21, duration: 0.08, wave: "triangle", volume: 0.08 },
    { frequency: C6, at: 0.3, duration: 0.8, wave: "sine" },
    { frequency: E6, at: 0.3, duration: 0.8, wave: "sine", volume: 0.08 },
    { frequency: G6, at: 0.3, duration: 0.8, wave: "sine", volume: 0.06 },
  ],
  // Two rising glides and a high ring.
  promotion: [
    { frequency: G5, to: C6, at: 0, duration: 0.16, wave: "triangle" },
    { frequency: C6, to: E6, at: 0.16, duration: 0.16, wave: "triangle" },
    { frequency: E6, at: 0.34, duration: 0.5, wave: "sine", volume: 0.1 },
    { frequency: G5, at: 0.34, duration: 0.5, wave: "triangle", volume: 0.06 },
  ],
  // A lock clicking open, then a shimmer rising out of it.
  lessonOpened: [
    { frequency: 1800, to: 900, at: 0, duration: 0.04, wave: "square", volume: 0.05 },
    { frequency: 1400, to: 700, at: 0.06, duration: 0.04, wave: "square", volume: 0.05 },
    { frequency: G5, to: C6, at: 0.12, duration: 0.3, wave: "sine" },
    { frequency: E6, at: 0.3, duration: 0.45, wave: "triangle", volume: 0.07 },
  ],
  // A sparkling chime climbing high, held as it rings out. It starts after
  // "right", which plays with it.
  mastered: [
    { frequency: C6, at: 0.22, duration: 0.12, wave: "sine", volume: 0.1 },
    { frequency: E6, at: 0.3, duration: 0.12, wave: "sine", volume: 0.1 },
    { frequency: G6, at: 0.38, duration: 0.12, wave: "sine", volume: 0.1 },
    { frequency: C7, at: 0.46, duration: 0.6, wave: "sine", volume: 0.09 },
    { frequency: G6, at: 0.46, duration: 0.6, wave: "triangle", volume: 0.05 },
  ],
  // A rising "whoosh" into a two-note power chord, played higher for each
  // milestone. It starts after "right", which plays with it.
  runMilestone: [
    { frequency: G4, to: C5, at: 0.2, duration: 0.12, wave: "sawtooth", volume: 0.05 },
    { frequency: C5, at: 0.3, duration: 0.3, wave: "square", volume: 0.06 },
    { frequency: G5, at: 0.3, duration: 0.3, wave: "triangle", volume: 0.09 },
  ],
};

/**
 * How long a sound waits, in seconds, for what it goes with to appear: the
 * League badge comes in after the end-of-Session sound (the stylesheet's
 * `league-badge-in` delay). Under reduced motion the badge shows at once, so
 * the sound plays at once too.
 */
const delays: Partial<Record<SoundName, number>> = { promotion: 1.8 };

const delayOf = (name: SoundName) =>
  matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : (delays[name] ?? 0);

let context: AudioContext | null = null;

/** Plays the sound `semitones` higher than written. */
const play = (name: SoundName, semitones: number) => {
  if (typeof AudioContext === "undefined") return;
  context ??= new AudioContext();
  const audio = context;
  // Browsers start the context suspended until the page has had a gesture.
  if (audio.state === "suspended") void audio.resume();
  const start = audio.currentTime + 0.01 + delayOf(name);
  const shift = 2 ** (semitones / 12);
  for (const note of sounds[name]) {
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    const from = start + note.at;
    const until = from + note.duration;
    oscillator.type = note.wave ?? "sine";
    oscillator.frequency.setValueAtTime(note.frequency * shift, from);
    if (note.to !== undefined) {
      oscillator.frequency.exponentialRampToValueAtTime(note.to * shift, until);
    }
    // A short attack and a decay to silence, so notes don't click.
    gain.gain.setValueAtTime(0.0001, from);
    gain.gain.exponentialRampToValueAtTime(note.volume ?? 0.12, from + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, until);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(from);
    oscillator.stop(until + 0.02);
  }
};

/**
 * Plays a short synthesised sound, `semitones` higher than written.
 * Silent: a sound that can't play is skipped.
 */
export class PlaySound extends Command.Service<PlaySound>()("sound/PlaySound", {
  args: { sound: SoundName, semitones: Schema.Number },
}) {
  static readonly layer = this.toLayer(({ sound, semitones }) =>
    Effect.sync(() => {
      try {
        play(sound, semitones);
      } catch {
        // No audio on this device: the app works without it.
      }
    }),
  );
}

/** Remembers on this device whether sounds are muted. */
export class SaveMuted extends Command.Service<SaveMuted>()("sound/SaveMuted", {
  args: { muted: Schema.Boolean },
}) {
  static readonly layer = this.toLayer(({ muted }) =>
    Effect.sync(() => {
      try {
        localStorage.setItem(storageKey, String(muted));
      } catch {
        // Storage full or blocked: the choice lasts until the page closes.
      }
    }),
  );
}

/** The Commands to play `sound`, `semitones` higher than written, none when muted. */
export const playSound = (muted: boolean, sound: SoundName, semitones = 0) =>
  muted ? [] : [PlaySound.make({ sound, semitones })];

const speaker = "M11 5 6 9H3v6h3l5 4z";
const waves = "M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13";
const slash = "M16 9.5l5 5M21 9.5l-5 5";

/** The button that mutes and unmutes sounds. It shows a crossed-out speaker while muted. */
export const MuteToggle = <M>(h: Html.H<M>, muted: boolean, onToggle: M) =>
  h.button
    .class("icon-button")
    .attrs({
      type: "button",
      "aria-label": "Couper le son",
      "aria-pressed": muted ? "true" : "false",
    })
    .on("click", onToggle)
    .children(
      h.svg
        .class("icon")
        .attrs({
          viewBox: "0 0 24 24",
          width: "24",
          height: "24",
          fill: "none",
          stroke: "currentColor",
          "stroke-width": "2",
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          "aria-hidden": "true",
        })
        .children(h.path.attr("d", speaker), h.path.attr("d", muted ? slash : waves)),
    );
