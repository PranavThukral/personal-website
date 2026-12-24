export type Command =
  | { type: "goal" | "box"; x: number; y: number }
  | { type: "lidar"; working: boolean }
  | { type: "speed"; times: number }
  | { type: "running"; running: boolean }
  | { type: "reset"; run: number };

export type Frame = {
  type: "frame";
  /** Which "Start over" it belongs to, counted from 0. */
  run: number;
  time: number;
  x: number;
  y: number;
  yaw: number;
  lidarX: number;
  lidarY: number;
  speed: number;
  turn: number;
  contacts: number;
  /** x, y pairs. */
  path: Float32Array;
  ranges: Float32Array;
  /** x, y, width, depth, radius for each obstacle. A radius means it is round. */
  obstacles: Float32Array;
  /** 400 x 400 cells of 10 cm: -1 unknown, 0 free, 100 occupied. Sent a few times a second. */
  map?: Int8Array;
};

export type Update =
  Frame | { type: "refused" } | { type: "failed" } | { type: "crashed" };
