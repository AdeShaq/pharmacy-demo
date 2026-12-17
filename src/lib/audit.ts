import { db } from "./db";

/** Append-only record of who touched patient data. Never put PHI in `detail`. */
export function audit(actorId: string | null, action: string, entity: string, entityId: string, detail?: string) {
  return db.auditLog.create({ data: { actorId, action, entity, entityId, detail } });
}
