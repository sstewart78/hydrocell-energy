
/**
 * Provision a Hydrocell administrator.
 * Run locally against the development database.
 */

import bcrypt from "bcryptjs";

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  const name = process.argv[3]?.trim();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !name || !password) {
    throw new Error(
      "Provide an email, name, and ADMIN_PASSWORD."
    );
  }

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    name.length > 150
  ) {
    throw new Error("Invalid administrator details.");
  }

  if (
    password.length < 12 ||
    bcrypt.truncates(password)
  ) {
    throw new Error(
      "Password must have at least 12 characters and fit within bcrypt's 72-byte limit."
    );
  }

  // This provisioning utility is local-only.
  if (
    !["localhost", "127.0.0.1"].includes(
      process.env.DB_HOST ?? ""
    ) ||
    process.env.DB_NAME !== "hydrocell"
  ) {
    throw new Error("Refusing non-local database.");
  }

  const { db, closeDb } = await import("../app/lib/db");
  const { adminUsers } = await import(
    "../app/lib/db/schema"
  );

  try {
    const passwordHash = await bcrypt.hash(password, 12);

    await db.insert(adminUsers).values({
      email,
      name,
      passwordHash,
      active: true,
    });

    console.log(`Administrator created: ${email}`);
  } finally {
    await closeDb();
  }
}

main().catch((error) => {
  console.error("Administrator creation failed:", error);
  process.exitCode = 1;
});
