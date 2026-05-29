import { PrismaClient, UserRole } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const superAdminEmail = process.env.SUPER_ADMIN_EMAIL ?? "superadmin@saferoad.local";
  const superAdminPasswordHash = process.env.SUPER_ADMIN_PASSWORD_HASH ?? null;

  // Create a SUPER_ADMIN placeholder user. Password hashing is implemented later (auth todo).
  await prisma.user.upsert({
    where: { email: superAdminEmail },
    update: { role: UserRole.SUPER_ADMIN },
    create: {
      role: UserRole.SUPER_ADMIN,
      email: superAdminEmail,
      passwordHash: superAdminPasswordHash,
      fullName: "Super Admin",
      isActive: true,
    },
  });

  // Sample cameras (edit/remove freely)
  await prisma.camera.upsert({
    where: { id: "ALG-001" },
    update: {},
    create: {
      id: "ALG-001",
      name: "Alger Centre Cam 1",
      wilayaCode: 16,
      zone: "Alger-Centre",
      latitude: 36.7525,
      longitude: 3.042,
    },
  });

  await prisma.camera.upsert({
    where: { id: "ORN-001" },
    update: {},
    create: {
      id: "ORN-001",
      name: "Oran Cam 1",
      wilayaCode: 31,
      zone: "Oran-Centre",
      latitude: 35.6971,
      longitude: -0.6308,
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    // eslint-disable-next-line no-console
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

