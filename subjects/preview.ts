import { spawn } from "node:child_process";

const mode = process.argv[2];
if (process.argv.length !== 3 || (mode !== "preview" && mode !== "sample")) {
  console.error("Usage: npm run subjects -- preview | sample");
  process.exit(1);
}
const sample = mode === "sample";
const server = spawn(
  process.execPath,
  [
    require.resolve("next/dist/bin/next"),
    "start",
    "-H",
    "127.0.0.1",
    "-p",
    sample ? "3107" : "3110",
  ],
  {
    stdio: "inherit",
    env: { ...process.env, NODE_ENV: "production", SUBJECTS_SAMPLE: sample ? "1" : "0" },
  },
);
server.on("exit", (status) => {
  process.exitCode = status ?? 1;
});
