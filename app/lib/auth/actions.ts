"use server"

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { db } from "@/app/lib/db";
import { adminUsers } from "@/app/lib/db/schema";
import {
  SESSION_COOKIE,
  SESSION_AGE,
  createSession,
  revokeCurrentSession,
} from "./session";

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (
    !email ||
    email.length > 255 ||
    !password ||
    password.length > 1024
  ) {
    redirect("/admin/login?error=1");
  }

  const [admin] = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.email, email))
    .limit(1)

  const valid = 
    admin?.active === true && 
    await bcrypt.compare(
      password, 
      admin.passwordHash
    );

  if (!valid) {
    redirect("/admin/login?error=1");
  }

  const token = await createSession(admin.id);

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: SESSION_AGE,
    path: "/",
  });

  redirect("/admin/orders");
}

export async function logoutAction() {
  await revokeCurrentSession();

  (await cookies()).delete(SESSION_COOKIE);
  
  redirect("/admin/login");
}