"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import goose from "../../public/goose.png";

const chords = [
  { name: "G", notes: [43, 47, 50, 55, 59, 67] },
  { name: "D", notes: [50, 57, 62, 66] },
  { name: "Em", notes: [40, 47, 52, 55, 59, 64] },
  { name: "Cmaj7", notes: [48, 52, 55, 59, 64] },
];

// A short burst of noise recirculates once per string period. Averaging
// adjacent samples damps the higher harmonics as each string rings out.
function strum(context: AudioContext, notes: number[]) {
  const rate = context.sampleRate;
  const buffer = context.createBuffer(1, rate * 2, rate);
  const samples = buffer.getChannelData(0);
  notes.forEach((note, index) => {
    const delay = Math.round(index * 0.025 * rate);
    const frequency = 440 * 2 ** ((note - 69) / 12);
    const period = Math.round(rate / frequency - 0.5);
    const string = Float32Array.from(
      { length: period },
      () => Math.random() * 2 - 1,
    );
    const decay = Math.exp(-3 / frequency);
    let previous = 0;
    for (let i = delay; i < samples.length; i++) {
      const slot = (i - delay) % period;
      const value = string[slot];
      string[slot] = (decay * (value + previous)) / 2;
      previous = value;
      samples[i] += value * 0.085;
    }
  });
  const source = context.createBufferSource();
  source.buffer = buffer;
  const tone = context.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = 3100;
  source.connect(tone).connect(context.destination);
  source.start();
}

export function GuitarGoose() {
  const audio = useRef<AudioContext | null>(null);
  const [count, setCount] = useState(0);
  const [silent, setSilent] = useState(false);

  useEffect(
    () => () => {
      void audio.current?.close();
    },
    [],
  );

  async function play() {
    const chord = chords[count % chords.length];
    setCount((n) => n + 1);
    try {
      const context = (audio.current ??= new AudioContext());
      if (context.state !== "running") await context.resume();
      if (context.state === "running") strum(context, chord.notes);
      setSilent(context.state !== "running");
    } catch {
      setSilent(true);
    }
  }

  return (
    <button
      type="button"
      className="goose"
      onClick={play}
      aria-label="Play a guitar chord with the Waterloo goose"
    >
      <Image
        src={goose}
        width={270}
        height={180}
        sizes="(max-width: 800px) 164px, 270px"
        preload
        alt=""
      />
      <span className="goose-caption" aria-live="polite">
        <svg viewBox="0 0 50 39" aria-hidden="true">
          <path
            d="M2 34Q28 37 43 4M30 11L44 3L45 17"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {silent
          ? "No audio"
          : count
            ? chords[(count - 1) % chords.length].name + "  ♪"
            : "play a chord"}
      </span>
      {count > 0 && (
        <span key={count} aria-hidden="true" className="strum-note">
          ♫
        </span>
      )}
    </button>
  );
}
