"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import goose from "../../public/goose.png";

const chords = [
  { name: "G", label: "G major" },
  { name: "D", label: "D major" },
  { name: "Em", label: "E minor" },
  { name: "Cmaj7", label: "C major seventh" },
];

async function loadLoop(context: AudioContext, name: string) {
  const response = await fetch(`/goose-guitar/${name.toLowerCase()}.flac`);
  if (!response.ok) throw new Error("Could not load the guitar loop");
  return context.decodeAudioData(await response.arrayBuffer());
}

// iOS can leave resume() pending after an interruption, so give up and offer a retry.
function within<T>(promise: Promise<T>, ms: number) {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("Audio did not start")), ms),
    ),
  ]);
}

type Voice = { source: AudioBufferSourceNode; volume: GainNode };
type Status = "idle" | "loading" | "playing" | "error";

export function GuitarGoose() {
  const button = useRef<HTMLButtonElement>(null);
  const audio = useRef<AudioContext | null>(null);
  const loops = useRef<Partial<Record<string, Promise<AudioBuffer>>>>({});
  const active = useRef<Voice | null>(null);
  // Stopped voices keep sounding while they fade out.
  const sounding = useRef(0);
  const [status, setStatus] = useState<Status>("idle");
  const [index, setIndex] = useState(0);
  const chord = chords[index];
  const captions = {
    idle: "play a chord",
    loading: "loading…",
    playing: `stop ${chord.name} ♪`,
    error: "try again",
  };

  function stop() {
    const voice = active.current;
    if (!voice) return;
    active.current = null;
    setStatus("idle");
    if (!voice.source.buffer) {
      if (!sounding.current) void audio.current?.suspend();
      return;
    }

    const now = voice.source.context.currentTime;
    voice.volume.gain.setTargetAtTime(0, now, 0.03);
    voice.source.stop(now + 0.18);
    // Only advance after a chord actually played. Starting it takes another click.
    setIndex((i) => (i + 1) % chords.length);
  }

  useEffect(() => {
    function onVisibilityChange() {
      if (document.hidden) stop();
    }
    // On smaller screens, opening a project hides the entire sidebar.
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width === 0) stop();
    });
    if (button.current) observer.observe(button.current);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      active.current = null;
      void audio.current?.close();
      audio.current = null;
      sounding.current = 0;
      loops.current = {};
    };
  }, []);

  async function toggle() {
    if (active.current) return stop();

    let voice: Voice | null = null;
    try {
      const context = (audio.current ??= new AudioContext());
      const source = context.createBufferSource();
      const volume = context.createGain();
      voice = { source, volume };
      active.current = voice;
      setStatus("loading");
      const cache = loops.current;
      const loop = (cache[chord.name] ??= loadLoop(context, chord.name).catch(
        (error) => {
          delete cache[chord.name];
          throw error;
        },
      ));
      const [buffer] = await Promise.all([
        loop,
        within(context.resume(), 4000),
      ]);
      // A second click or a hidden tab may have cancelled this request.
      if (active.current !== voice) return;

      source.buffer = buffer;
      source.loop = true;
      source.onended = () => {
        sounding.current--;
        if (!active.current && !sounding.current && context.state === "running")
          void context.suspend();
      };
      source.connect(volume).connect(context.destination);
      const now = context.currentTime;
      volume.gain.setValueAtTime(0, now);
      volume.gain.setTargetAtTime(1, now, 0.008);
      source.start(now);
      sounding.current++;
      setStatus("playing");
    } catch {
      if (active.current !== voice) return;
      active.current = null;
      void audio.current?.close();
      audio.current = null;
      sounding.current = 0;
      setStatus("error");
    }
  }

  const playing = status === "playing" || status === "loading";
  return (
    <button
      ref={button}
      type="button"
      className="goose"
      onClick={toggle}
      aria-label={`Loop the ${chord.label} guitar arpeggio with the Waterloo goose`}
      aria-pressed={playing}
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
        {captions[status]}
      </span>
      {status === "playing" && (
        <span aria-hidden="true" className="strum-note">
          ♫
        </span>
      )}
    </button>
  );
}
