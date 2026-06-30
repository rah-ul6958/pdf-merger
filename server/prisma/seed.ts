import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const hashedPassword = await bcrypt.hash('admin123', 12);

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@pdftools.com' },
    update: {},
    create: {
      email: 'admin@pdftools.com',
      name: 'Admin User',
      password: hashedPassword,
      role: 'ADMIN',
      plan: 'ENTERPRISE',
      provider: 'local',
    },
  });

  console.log('Created admin user:', adminUser);

  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@pdftools.com' },
    update: {},
    create: {
      email: 'demo@pdftools.com',
      name: 'Demo User',
      password: await bcrypt.hash('demo123', 12),
      role: 'USER',
      plan: 'FREE',
      provider: 'local',
    },
  });

  console.log('Created demo user:', demoUser);
  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
