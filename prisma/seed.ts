import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('MailboxDemo!2026', 12);
  const users = [
    { email: 'admin@postbox.test', name: 'Avery Admin', role: 'ADMIN' as const },
    { email: 'customer@postbox.test', name: 'Casey Customer', role: 'CUSTOMER' as const },
  ];
  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: { name: user.name, role: user.role, passwordHash },
      create: { ...user, passwordHash },
    });
  }
  console.info('Seeded demo users: admin@postbox.test and customer@postbox.test');
  console.info('Demo password: MailboxDemo!2026');
}

main().finally(async () => { await prisma.$disconnect(); });
