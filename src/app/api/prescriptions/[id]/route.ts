import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { audit } from "@/lib/audit";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const s = await getSession();
  if (!s) return new NextResponse("Sign in to view this file.", { status: 401 });
  const { id } = await params;
  const rx = await db.prescription.findUnique({ where: { id } });
  const allowed = rx && (rx.userId === s.uid || s.role === "PHARMACIST" || s.role === "ADMIN");
  if (!rx || !allowed) return new NextResponse("Not found", { status: 404 });
  await audit(s.uid, "prescription.view", "Prescription", rx.id);
  const file = await db.prescriptionFile.findUnique({ where: { prescriptionId: rx.id } });
  if (!file) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(new Uint8Array(file.data), {
    headers: {
      "Content-Type": rx.mimeType,
      "Content-Disposition": `inline; filename="prescription.${rx.mimeType === "application/pdf" ? "pdf" : rx.mimeType === "image/png" ? "png" : "jpg"}"`,
      "Cache-Control": "private, no-store",
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
    },
  });
}
