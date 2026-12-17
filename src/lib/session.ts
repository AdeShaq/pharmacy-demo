import { SignJWT, jwtVerify } from "jose";

export type Role = "CUSTOMER" | "PHARMACIST" | "ADMIN";
export type Session = { uid: string; role: Role; name: string };

export const SESSION_COOKIE = "session";
const key = () => new TextEncoder().encode(process.env.AUTH_SECRET ?? "");

export async function signSession(s: Session) {
  return new SignJWT(s).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("8h").sign(key());
}

export async function verifySession(token?: string): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    return { uid: String(payload.uid), role: payload.role as Role, name: String(payload.name) };
  } catch {
    return null;
  }
}
