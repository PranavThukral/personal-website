import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join, isAbsolute } from "node:path";
import { cookies } from "next/headers";
import { validate } from "../../subjects/model";

export const cookieName = "subjects-session";
export const lifetime = 8 * 3600;
export const directory = process.env.SUBJECTS_READER_DIR;
export async function key() {
  if (!directory || !isAbsolute(directory)) throw new Error("Reader unavailable");
  const secret = (
    await readFile(/* turbopackIgnore: true */ join(directory, "reader.key"), "utf8")
  ).trim();
  if (!/^[a-f0-9]{64}$/.test(secret)) throw new Error("Reader unavailable");
  return secret;
}
export function equal(a: string, b: string) {
  const x = Buffer.from(a),
    y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
export function session(secret: string, expires: string) {
  return (
    expires +
    "." +
    createHmac("sha256", secret)
      .update("subjects/owner/" + expires)
      .digest("hex")
  );
}
export async function privateLibrary() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!directory || !token) return null;
  const [expires] = token.split(".");
  if (!/^\d+$/.test(expires) || Number(expires) <= Date.now()) return null;
  if (!equal(session(await key(), expires), token)) return null;
  return validate(
    JSON.parse(
      await readFile(/* turbopackIgnore: true */ join(directory, "reviewed.json"), "utf8"),
    ),
  );
}
