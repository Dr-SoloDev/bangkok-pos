import { PrismaClient } from "../generated/prisma/index.js";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const branch = await prisma.branch.upsert({
    where: { code: "BKK" },
    update: {},
    create: {
      code: "BKK",
      name: "สาขากรุงเทพฯ",
      costMethod: "FIFO",
    },
  });

  const hashedPassword = await bcrypt.hash("admin1234", 10);
  await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      name: "ผู้ดูแลระบบ",
      email: "admin@bangkok-pos.local",
      password: hashedPassword,
      role: "ADMIN",
      branchId: branch.id,
    },
  });

  for (const name of ["เหล็ก", "สแตนเลส", "ทองแดง"]) {
    await prisma.category.upsert({
      where: { name_branchId: { name, branchId: branch.id } },
      update: {},
      create: { name, branchId: branch.id, defaultUnit: "กก." },
    });
  }

  const sellers = [
    { fullName: "สมชาย ใจดี", phone: "081-111-1111" },
    { fullName: "สมหญิง รักงาน", phone: "082-222-2222" },
    { fullName: "วิชัย มั่นคง", phone: "083-333-3333" },
  ];

  for (const s of sellers) {
    const existing = await prisma.seller.findFirst({
      where: { fullName: s.fullName, branchId: branch.id },
    });
    if (!existing) {
      await prisma.seller.create({ data: { ...s, branchId: branch.id } });
    }
  }

  console.log("Seed complete — branch BKK, admin user, 3 categories, 3 sellers");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
