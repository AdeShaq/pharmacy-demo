import "server-only";

/**
 * Prescription uploads are stored in the database (PrescriptionFile), never on disk or at a public URL,
 * and are only served through /api/prescriptions/[id] to the patient and pharmacy staff.
 * Vercel rejects requests over 4.5 MB, so the browser shrinks large photos before upload.
 */
export const MAX_BYTES = 4 * 1024 * 1024;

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
