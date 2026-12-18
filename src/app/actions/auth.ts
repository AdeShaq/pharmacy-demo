"use server";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { endSession, startSession } from "@/lib/auth";
import type { Role } from "@/lib/session";

const withFlash = (url: string, flash: string) => `${url}${url.includes("?") ? "&" : "?"}flash=${flash}`;

export type FormState = { error?: string } | undefined;

const safeNext = (n: FormDataEntryValue | null) => {
  const s = typeof n === "string" ? n : "";
  return s.startsWith("/") && !s.startsWith("//") ? s : "";
};

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") || "").trim().toLowerCase();
  const password = String(form.get("password") || "");
  const user = await db.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) return { error: "Email or password is wrong. Check both and try again." };
  await startSession({ uid: user.id, role: user.role as Role, name: user.name });
  const home = user.role === "ADMIN" ? "/admin" : user.role === "PHARMACIST" ? "/pharmacist" : "/shop";
  redirect(withFlash(safeNext(form.get("next")) || home, "signed-in"));
}

const Register = z.object({
  name: z.string().trim().min(2, "Enter your full name."),
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(8, "Use at least 8 characters for your password."),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter your date of birth."),
  allergies: z.string().trim().max(200).optional(),
  consent: z.literal("on", { message: "Agree to the privacy policy to create an account." }),
});

export async function register(_: FormState, form: FormData): Promise<FormState> {
  const parsed = Register.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { name, email, password, dateOfBirth, allergies } = parsed.data;
  const age = (Date.now() - new Date(dateOfBirth).getTime()) / (365.25 * 864e5);
  if (age < 18) return { error: "You must be 18 or over to order from this pharmacy." };
  if (await db.user.findUnique({ where: { email } })) return { error: "An account with this email already exists. Sign in instead." };
  const user = await db.user.create({ data: { name, email, dateOfBirth, allergies: allergies || null, passwordHash: await bcrypt.hash(password, 10) } });
  await startSession({ uid: user.id, role: "CUSTOMER", name: user.name });
  redirect(withFlash(safeNext(form.get("next")) || "/shop", "registered"));
}

export async function logout() {
  await endSession();
  redirect("/?flash=signed-out");
}
