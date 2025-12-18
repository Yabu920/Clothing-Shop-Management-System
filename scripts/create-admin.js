require('dotenv').config();
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const bcrypt = require("bcryptjs");

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

async function main() {
    const email = "admin@shop.com";
    const password = "Admin@123"; // change later
    const hash = await bcrypt.hash(password, 10);

    await prisma.user.upsert({
        where: { email },
        update: {
            password: hash,
            status: "ACTIVE",
            role: "ADMIN",
            name: "Admin",
        },
        create: {
            email,
            name: "Admin",
            password: hash,
            role: "ADMIN",
            status: "ACTIVE",
        },
    });

    console.log("✅ Admin user created/updated:");
    console.log("Email:", email);
    console.log("Password:", password);
}

main()
    .catch(console.error)
    .finally(async () => prisma.$disconnect());
