"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Command, Frame, Update } from "./messages";
import s from "./robot.module.css";

const VIEW = 15.6; // metres from the centre to each edge of the drawing
const CELLS = 400;
const CELL = 0.1;
const FIRST_GOAL: Point = { x: 11, y: 9 };
const ARRIVED = 0.35;
const colours = {
  unknown: "#e6e5dd",
  free: "#ffffff",
  wall: "#22231f",
  hidden: "#868d95",
  route: "#1844b5",
  scan: "rgba(24, 68, 181, 0.07)",
  trail: "rgba(24, 68, 181, 0.28)",
  body: "#ffd34d",
};

type Point = { x: number; y: number };
type Trip = {
  goal: Point;
  began: number;
  best: number;
  bestAt: number;
  took?: number;
};
type Readout = {
  status: string;
  speed: number;
  left: number;
  seen: number;
  contacts: number;
};

const length = (path: Float32Array) => {
  let total = 0;
  for (let i = 2; i < path.length; i += 2)
    total += Math.hypot(path[i] - path[i - 2], path[i + 1] - path[i - 1]);
  return total;
};

/** Says what the robot is doing, and keeps score of the trip as it goes. */
function follow(trip: Trip | undefined, frame: Frame, lidar: boolean) {
  if (!lidar) return "It can’t see, so it won’t move.";
  if (!trip) return "Waiting for somewhere to go.";
  if (trip.took !== undefined) return `Arrived in ${trip.took.toFixed(1)} s.`;
  const still = frame.speed === 0 && frame.turn === 0;
  const away = Math.hypot(
    frame.lidarX - trip.goal.x,
    frame.lidarY - trip.goal.y,
  );
  if (away < ARRIVED && still) {
    trip.took = frame.time - trip.began;
    return `Arrived in ${trip.took.toFixed(1)} s.`;
  }
  if (frame.path.length === 0)
    return frame.time - trip.began < 1
      ? "Planning a route."
      : "No route there. It needs about 1.3 m of space all round.";
  const left = length(frame.path);
  // A route can also grow, when the lidar finds something in the way.
  if (left < trip.best - 0.3 || left > trip.best + 1.5) {
    trip.best = left;
    trip.bestAt = frame.time;
  }
  if (frame.time - trip.bestAt > 20)
    return "Stuck in a tight spot. Pick another goal or start over.";
  if (frame.speed < 0) return "Too close to something. Backing away.";
  return frame.speed === 0 && frame.turn !== 0
    ? "Turning to face the route."
    : "Following the route.";
}

export default function Robot() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const worker = useRef<Worker>(undefined);
  const latest = useRef<Frame>(undefined);
  const trip = useRef<Trip>(undefined);
  const trail = useRef<Point[]>([]);
  const cursor = useRef<Point>(undefined);
  const lidarOn = useRef(true);
  const chart = useRef<HTMLCanvasElement>(undefined);
  const run = useRef(0);
  const placing = useRef<"goal" | "box">("goal");
  const [mode, setMode] = useState<"goal" | "box">("goal");
  const [lidar, setLidar] = useState(true);
  const [fast, setFast] = useState(false);
  const [note, setNote] = useState("");
  const [marker, setMarker] = useState("");
  const [readout, setReadout] = useState<Readout>();

  const tell = useCallback(
    (command: Command) => worker.current?.postMessage(command),
    [],
  );

  const go = useCallback(
    (goal: Point) => {
      const began = latest.current?.time ?? 0;
      trip.current = { goal, began, best: Infinity, bestAt: began };
      tell({ type: "goal", ...goal });
    },
    [tell],
  );

  const draw = useCallback(() => {
    const surface = canvas.current;
    const frame = latest.current;
    const pen = surface?.getContext("2d");
    if (!surface || !frame || !pen) return;
    const scale = surface.width / (2 * VIEW);
    const pixel = surface.width / surface.clientWidth || 1;
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.fillStyle = colours.unknown;
    pen.fillRect(0, 0, surface.width, surface.height);
    // World coordinates from here: metres, with y upwards.
    pen.setTransform(
      scale,
      0,
      0,
      -scale,
      surface.width / 2,
      surface.height / 2,
    );
    const thin = pixel / scale;
    if (chart.current) {
      const half = (CELLS * CELL) / 2;
      pen.imageSmoothingEnabled = false;
      pen.drawImage(chart.current, -half, -half, 2 * half, 2 * half);
    }

    if (lidarOn.current) {
      pen.beginPath();
      frame.ranges.forEach((range, i) => {
        const angle = frame.yaw - Math.PI + (i * 2 * Math.PI) / 255;
        const reach = Math.min(range, 20);
        pen.lineTo(
          frame.lidarX + reach * Math.cos(angle),
          frame.lidarY + reach * Math.sin(angle),
        );
      });
      pen.closePath();
      pen.fillStyle = colours.scan;
      pen.fill();
    }

    pen.lineWidth = 1.25 * thin;
    pen.strokeStyle = colours.hidden;
    pen.setLineDash([4 * thin, 4 * thin]);
    for (let i = 0; i < frame.obstacles.length; i += 5) {
      const [x, y, width, depth, radius] = frame.obstacles.subarray(i, i + 5);
      pen.beginPath();
      if (radius > 0) pen.arc(x, y, radius, 0, 2 * Math.PI);
      else pen.rect(x - width / 2, y - depth / 2, width, depth);
      pen.stroke();
    }
    pen.setLineDash([]);

    pen.lineJoin = pen.lineCap = "round";
    pen.strokeStyle = colours.trail;
    pen.lineWidth = 2 * thin;
    pen.beginPath();
    for (const { x, y } of trail.current) pen.lineTo(x, y);
    pen.stroke();

    pen.strokeStyle = colours.route;
    pen.lineWidth = 2.5 * thin;
    pen.beginPath();
    for (let i = 0; i < frame.path.length; i += 2)
      pen.lineTo(frame.path[i], frame.path[i + 1]);
    pen.stroke();

    if (trip.current) {
      const { x, y } = trip.current.goal;
      pen.beginPath();
      pen.arc(x, y, 0.45, 0, 2 * Math.PI);
      pen.fillStyle = "white";
      pen.fill();
      pen.stroke();
      pen.beginPath();
      pen.arc(x, y, 0.16, 0, 2 * Math.PI);
      pen.fillStyle = colours.route;
      pen.fill();
    }

    pen.save();
    pen.translate(frame.x, frame.y);
    pen.rotate(frame.yaw);
    pen.fillStyle = colours.wall;
    pen.fillRect(-0.2, -0.7, 0.4, 0.2);
    pen.fillRect(-0.2, 0.5, 0.4, 0.2);
    pen.fillStyle = colours.body;
    pen.strokeStyle = colours.wall;
    pen.lineWidth = 1.5 * thin;
    pen.beginPath();
    pen.roundRect(-0.5, -0.5, 2, 1, 0.18);
    pen.fill();
    pen.stroke();
    pen.beginPath();
    pen.arc(1.3, 0, 0.13, 0, 2 * Math.PI);
    pen.fillStyle = colours.wall;
    pen.fill();
    pen.restore();

    if (cursor.current) {
      const { x, y } = cursor.current;
      pen.strokeStyle = colours.route;
      pen.lineWidth = 1.5 * thin;
      pen.beginPath();
      if (placing.current === "box") pen.rect(x - 0.5, y - 0.5, 1, 1);
      else pen.arc(x, y, 0.45, 0, 2 * Math.PI);
      pen.stroke();
    }
  }, []);

  useEffect(() => {
    const surface = canvas.current;
    if (!surface) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const paper = document.createElement("canvas");
    paper.width = paper.height = CELLS;
    const ink = paper.getContext("2d");
    if (!ink) return;
    const pixels = ink.createImageData(CELLS, CELLS);
    let started = false;
    let seen = 0;

    const receive = ({ data }: MessageEvent<Update>) => {
      if (data.type === "refused") {
        setNote("That’s too close to the robot for a box.");
        return;
      }
      if (data.type === "failed") {
        setNote("The simulator couldn’t load in this browser.");
        return;
      }
      if (data.type === "crashed") {
        setNote("The simulator stopped. Start over to try again.");
        return;
      }
      // Sent before "Start over" reached the simulator.
      if (data.run !== run.current) return;
      latest.current = data;
      if (data.map) {
        const cells = new Uint32Array(pixels.data.buffer);
        let known = 0;
        data.map.forEach((value, i) => {
          if (value >= 0) known++;
          cells[i] = value < 0 ? 0 : 0xffffffff;
        });
        // A wall is one cell deep, so each is drawn over its neighbours too, or it looks dotted.
        data.map.forEach((value, i) => {
          if (value >= 100)
            for (const at of [i, i + 1, i + CELLS, i + CELLS + 1])
              cells[at] = 0xff1f2322;
        });
        ink.putImageData(pixels, 0, 0);
        chart.current = paper;
        // The walls enclose 29.5 m square.
        seen = Math.min(1, known / (29.5 / CELL) ** 2);
      }
      if (!started) {
        started = true;
        if (!still) go(FIRST_GOAL);
      }
      const end = trail.current.at(-1);
      if (!end || Math.hypot(end.x - data.lidarX, end.y - data.lidarY) > 0.15) {
        trail.current.push({ x: data.lidarX, y: data.lidarY });
      }
      const status = follow(trip.current, data, lidarOn.current);
      if (data.map)
        setReadout({
          status,
          speed: Math.abs(data.speed),
          left: length(data.path),
          seen,
          contacts: data.contacts,
        });
      draw();
    };

    const fit = () => {
      const size = Math.round(surface.clientWidth * devicePixelRatio);
      if (size && surface.width !== size) surface.width = surface.height = size;
      draw();
    };
    const resized = new ResizeObserver(fit);
    resized.observe(surface);

    // Nothing is fetched until the drawing is nearly in view, and it rests when it isn't.
    const watched = new IntersectionObserver(
      ([{ isIntersecting }]) => {
        if (isIntersecting && !worker.current) {
          const engine = new Worker(
            new URL("./simulation.worker.ts", import.meta.url),
            { type: "module" },
          );
          engine.onmessage = receive;
          engine.onerror = () =>
            setNote("The simulator couldn’t load in this browser.");
          worker.current = engine;
        }
        tell({ type: "running", running: isIntersecting });
      },
      { rootMargin: "150px" },
    );
    watched.observe(surface);
    return () => {
      resized.disconnect();
      watched.disconnect();
      worker.current?.terminate();
      worker.current = undefined;
    };
  }, [draw, go, tell]);

  const place = (point: Point) => {
    if (!latest.current) return;
    setNote("");
    if (mode === "goal") go(point);
    else tell({ type: "box", ...point });
  };
  const locate = (event: React.MouseEvent<HTMLCanvasElement>): Point => {
    const box = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - box.left) / box.width - 0.5) * 2 * VIEW,
      y: (0.5 - (event.clientY - box.top) / box.height) * 2 * VIEW,
    };
  };
  const steer = (event: React.KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, 1],
      ArrowDown: [0, -1],
    };
    const at = cursor.current ?? { x: 0, y: 5 };
    if (moves[event.key]) {
      const clamp = (value: number) => Math.max(-14, Math.min(14, value));
      const [x, y] = moves[event.key];
      const to = { x: clamp(at.x + x), y: clamp(at.y + y) };
      cursor.current = to;
      const metres = (value: number) => `${Math.abs(Math.round(value))} m`;
      setMarker(
        `${metres(to.x)} ${to.x < 0 ? "left" : "right"} and ${metres(to.y)} ${to.y < 0 ? "below" : "above"} the middle`,
      );
    } else if (event.key === "Enter" || event.key === " ") {
      place(at);
    } else return;
    event.preventDefault();
    draw();
  };
  const choose = (next: "goal" | "box") => {
    placing.current = next;
    setMode(next);
    setNote("");
  };
  const restart = () => {
    trip.current = undefined;
    trail.current = [];
    latest.current = undefined;
    lidarOn.current = true;
    setLidar(true);
    setNote("");
    tell({ type: "reset", run: ++run.current });
  };

  return (
    <figure className={s.demo}>
      <div className={s.controls}>
        <div role="group" aria-label="What a click on the map does">
          <button
            type="button"
            disabled={!readout}
            aria-pressed={mode === "goal"}
            onClick={() => choose("goal")}
          >
            Set a goal
          </button>
          <button
            type="button"
            disabled={!readout}
            aria-pressed={mode === "box"}
            onClick={() => choose("box")}
          >
            Drop a box
          </button>
        </div>
        <button
          type="button"
          disabled={!readout}
          aria-pressed={!lidar}
          onClick={() => {
            lidarOn.current = !lidar;
            setLidar(!lidar);
            tell({ type: "lidar", working: !lidar });
          }}
        >
          Cover the lidar
        </button>
        <button
          type="button"
          disabled={!readout}
          aria-pressed={fast}
          onClick={() => {
            setFast(!fast);
            tell({ type: "speed", times: fast ? 1 : 4 });
          }}
        >
          4× speed
        </button>
        <button type="button" disabled={!readout} onClick={restart}>
          Start over
        </button>
      </div>
      <div className={s.stage}>
        <canvas
          ref={canvas}
          className={s.map}
          tabIndex={0}
          role="application"
          aria-label="Map of the robot’s surroundings. Arrow keys move a marker one metre and Enter places the goal or box there."
          onClick={(event) => place(locate(event))}
          onPointerMove={(event) => {
            if (event.pointerType === "touch") return;
            cursor.current = locate(event);
            draw();
          }}
          onPointerLeave={() => {
            cursor.current = undefined;
            draw();
          }}
          onBlur={() => {
            cursor.current = undefined;
            draw();
          }}
          onKeyDown={steer}
        />
        <p className="sr-only" aria-live="polite">
          {marker}
        </p>
        <div className={s.side}>
          <p className={s.status} role="status">
            {note || readout?.status || "Loading the robot."}
          </p>
          <dl>
            <div>
              <dt>Speed</dt>
              <dd>{(readout?.speed ?? 0).toFixed(1)} m/s</dd>
            </div>
            <div>
              <dt>Route left</dt>
              <dd>{(readout?.left ?? 0).toFixed(1)} m</dd>
            </div>
            <div>
              <dt>Floor mapped</dt>
              <dd>{Math.round((readout?.seen ?? 0) * 100)}%</dd>
            </div>
            <div>
              <dt>Bumps</dt>
              <dd>{readout?.contacts ?? 0}</dd>
            </div>
          </dl>
          <ul className={s.key}>
            <li data-mark="wall">Mapped by the lidar</li>
            <li data-mark="hidden">There, but not seen yet</li>
            <li data-mark="unknown">Unexplored</li>
            <li data-mark="route">Planned route</li>
          </ul>
        </div>
      </div>
      <figcaption>
        The same C++ source as the robot’s four ROS 2 nodes, compiled to
        WebAssembly. The room, robot and lidar are a simplified, flat copy of
        the Gazebo world.
      </figcaption>
    </figure>
  );
}
