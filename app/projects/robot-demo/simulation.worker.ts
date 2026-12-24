// Runs the robot's compiled ROS 2 nodes. Planning can take tens of milliseconds, so it stays
// off the page's own thread.
import type { Command, Update } from "./messages";

type Robot = {
  memory: WebAssembly.Memory;
  _initialize(): void;
  start(): void;
  advance(ticks: number): void;
  set_goal(x: number, y: number): void;
  add_box(x: number, y: number, size: number): number;
  set_lidar(working: number): void;
  read_state(): number;
  read_path(): number;
  read_map(): number;
  read_ranges(): number;
  obstacle_count(): number;
  read_obstacles(): number;
};

const scope = self as unknown as {
  onmessage: (event: MessageEvent<Command>) => void;
  postMessage(update: Update, transfer?: Transferable[]): void;
};
const FRAME_MS = 33;
const TICK_MS = 10;
const MAP_EVERY = 6;

let robot: Robot | undefined;
let running = true;
let times = 1;
let frames = 0;
let run = 0;
let last = performance.now();

const compiled = fetch("/robot/navigation.wasm").then(async (response) => {
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return WebAssembly.compile(await response.arrayBuffer());
});

async function reset(id: number) {
  // The old robot stops at once, and only the newest reset gets to replace it.
  robot = undefined;
  run = id;
  const wasm = await compiled;
  // The C++ library asks for a console it never needs.
  const wasi = Object.fromEntries(
    WebAssembly.Module.imports(wasm).map(({ name }) => [name, () => 0]),
  );
  const instance = await WebAssembly.instantiate(wasm, {
    wasi_snapshot_preview1: wasi,
  });
  if (run !== id) return;
  const next = instance.exports as unknown as Robot;
  next._initialize();
  next.start();
  next.advance(50);
  robot = next;
  frames = 0;
  send(next);
}

function send(from: Robot) {
  const floats = (at: number, length: number) =>
    new Float32Array(from.memory.buffer, at, length).slice();
  const [time, x, y, yaw, lidarX, lidarY, speed, turn, contacts, points] =
    new Float64Array(from.memory.buffer, from.read_state(), 10).slice();
  const path = floats(from.read_path(), points * 2);
  const obstacles = floats(from.read_obstacles(), from.obstacle_count() * 5);
  const ranges = floats(from.read_ranges(), 256);
  const mapAt = frames++ % MAP_EVERY === 0 ? from.read_map() : 0;
  const map = mapAt
    ? new Int8Array(from.memory.buffer, mapAt, 400 * 400).slice()
    : undefined;
  scope.postMessage(
    {
      type: "frame",
      run,
      time,
      x,
      y,
      yaw,
      lidarX,
      lidarY,
      speed,
      turn,
      contacts,
      path,
      ranges,
      obstacles,
      map,
    },
    [
      path.buffer,
      ranges.buffer,
      obstacles.buffer,
      ...(map ? [map.buffer] : []),
    ],
  );
}

setInterval(() => {
  const now = performance.now();
  // A background tab wakes rarely; don't make up for lost time all at once.
  const elapsed = Math.min(now - last, 100);
  last = now;
  if (!running || !robot) return;
  try {
    robot.advance(Math.max(1, Math.round((elapsed * times) / TICK_MS)));
    send(robot);
  } catch (error) {
    // After a trap its memory can't be trusted, so this one is finished.
    robot = undefined;
    console.error(error);
    scope.postMessage({ type: "crashed" });
  }
}, FRAME_MS);

const fail = (error: unknown) => {
  console.error(error);
  scope.postMessage({ type: "failed" });
};

scope.onmessage = ({ data }) => {
  if (data.type === "reset") reset(data.run).catch(fail);
  else if (data.type === "running") running = data.running;
  else if (data.type === "speed") times = data.times;
  else if (data.type === "lidar") robot?.set_lidar(data.working ? 1 : 0);
  else if (data.type === "goal") robot?.set_goal(data.x, data.y);
  else if (robot && !robot.add_box(data.x, data.y, 1))
    scope.postMessage({ type: "refused" });
};

reset(run).catch(fail);
