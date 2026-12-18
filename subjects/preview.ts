import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { validate } from "./model";

const directory = resolve(
  process.env.SUBJECTS_READER_DIR ??
    join(process.env.LOCALAPPDATA ?? homedir(), "Subjects", "winter-2027", "reader"),
);

if (process.argv.length !== 3 || process.argv[2] !== "preview") {
  console.error("Usage: npm run subjects -- preview");
  process.exit(1);
}
try {
  const key = readFileSync(join(directory, "reader.key"), "utf8").trim();
  if (!/^[a-f0-9]{64}$/.test(key)) throw new Error();
  validate(JSON.parse(readFileSync(join(directory, "reviewed.json"), "utf8")));
} catch {
  console.error("The private reader needs a valid reader.key and reviewed.json.");
  process.exit(1);
}
const server = spawn(
  process.execPath,
  [require.resolve("next/dist/bin/next"), "start", "-H", "127.0.0.1", "-p", "3110"],
  {
    stdio: "inherit",
    env: { ...process.env, NODE_ENV: "production", SUBJECTS_READER_DIR: directory },
  },
);
server.on("exit", (status) => {
  process.exitCode = status ?? 1;
});
