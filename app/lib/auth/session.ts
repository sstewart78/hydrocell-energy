import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt} from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { db } from "@/app/lib/db";
import { adminUsers, adminSessions } from "@/app/lib/db/schema";
import { connection } from "next/server";

export const SESSION_COOKIE = "hydrocell_admin_session";
export const SESSION_AGE = 60 * 60 * 8; // 8 hours

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(adminId: number) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_AGE * 1000);

  await db.insert(adminSessions).values({
    tokenHash: hashToken(token),
    adminId,
    expiresAt,
  });

  return token;
}
  
export async function getCurrentAdmin() {
  // Session validation must happen at request time
  await connection();
  
  const token = (await cookies()).get(SESSION_COOKIE)?.value;

  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
    return null;
  }

  const [admin] = await db
    .select({
      id: adminUsers.id,
      name: adminUsers.name,
      email: adminUsers.email,
    })
    .from(adminSessions)
    .innerJoin(
      adminUsers, 
      eq(adminSessions.adminId, adminUsers.id)
    )
    .where(
      and(
        eq(adminSessions.tokenHash, hashToken(token)),
        gt(adminSessions.expiresAt, new Date()),
        eq(adminUsers.active, true)
      )
    )
    .limit(1);

  return admin ?? null;
}

export async function requireAdmin() {
  const admin = await getCurrentAdmin();

  if (!admin) {
    redirect("/admin/login");
  }

  return admin;
}

export async function revokeCurrentSession() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;

   if (token && /^[a-f0-9]{64}$/.test(token)) {
    await db
      .delete(adminSessions)
      .where(
        eq(adminSessions.tokenHash, hashToken(token))
      );
  }
} 