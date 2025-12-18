import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
    const email = "admin@shop.com";
    const password = "Admin@123"; // change later
    const hashed = await bcrypt.hash(password, 10);

    await prisma.user.upsert({
        where: { email },
        update: {},
        create: {
            name: "Admin",
            email,
            password: hashed,
            role: "ADMIN",
            status: "ACTIVE",
            phone: null,
        },
    });

    console.log("✅ Seeded admin user:");
    console.log("Email:", email);
    console.log("Password:", password);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
