import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, writeFile, unlink, readFile } from "node:fs/promises";
import path from "node:path";

/** Prescriptions live outside /public and are only served through an authorised route. */
const DIR = path.join(process.cwd(), "storage", "prescriptions");
export const MAX_BYTES = 5 * 1024 * 1024;

const SIGNATURES: [string, number[], string][] = [
  ["application/pdf", [0x25, 0x50, 0x44, 0x46], "pdf"],
  ["image/png", [0x89, 0x50, 0x4e, 0x47], "png"],
  ["image/jpeg", [0xff, 0xd8, 0xff], "jpg"],
];

/** Checks the file's real bytes, not the name or browser-reported type. */
export function sniff(buf: Buffer) {
  const hit = SIGNATURES.find(([, sig]) => sig.every((b, i) => buf[i] === b));
  return hit ? { mime: hit[0], ext: hit[2] } : null;
}

export async function saveUpload(buf: Buffer, ext: string) {
  await mkdir(DIR, { recursive: true });
  const name = `${randomBytes(16).toString("hex")}.${ext}`;
  await writeFile(path.join(DIR, name), buf, { mode: 0o600 });
  return name;
}

const safe = (name: string) => path.join(DIR, path.basename(name));
export const readUpload = (name: string) => readFile(safe(name));
export const deleteUpload = (name: string) => unlink(safe(name)).catch(() => {});
