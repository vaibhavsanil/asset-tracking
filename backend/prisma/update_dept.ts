import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  await prisma.department.updateMany({
    where: { name: 'Headquarters', code: 'TEMP' },
    data: { code: 'HQ' }
  });
  console.log('Updated Headquarters department code to HQ');
}

main().catch(console.error).finally(() => prisma.$disconnect());
