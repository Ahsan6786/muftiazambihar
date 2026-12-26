import "dotenv/config";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, pool, adminUsers, adminSessions } from "./index";

async function updateAdmin() {
  const email = (process.env.ADMIN_DEFAULT_EMAIL || "admin@gmail.com").toLowerCase();
  const password = process.env.ADMIN_DEFAULT_PASSWORD;
  if (!password) {
    throw new Error("Set ADMIN_DEFAULT_PASSWORD in .env before updating admin password.");
  }
  const passwordHash = await bcrypt.hash(password, 12);

  await db.delete(adminSessions);
  await db
    .delete(adminUsers)
    .where(eq(adminUsers.email, "admin@muftiazambihar.org"));

  await db
    .insert(adminUsers)
    .values({
      email,
      name: "Admin",
      passwordHash,
      role: "super_admin",
    })
    .onConflictDoUpdate({
      target: adminUsers.email,
      set: {
        passwordHash,
        role: "super_admin",
        updatedAt: new Date(),
      },
    });

  console.log(`Admin credentials updated for ${email}`);
  await pool.end();
}

updateAdmin().catch((err) => {
  console.error("Failed to update admin:", err);
  process.exit(1);
});
