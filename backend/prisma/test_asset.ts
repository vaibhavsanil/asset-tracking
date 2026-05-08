import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function test() {
  const hq = await prisma.department.findUnique({ where: { name: 'Headquarters' } });
  if (!hq) throw new Error('HQ not found');

  console.log('Found HQ:', hq.id);

  const prefix = `KA-${hq.code}-${new Date().getFullYear()}-`;
  const lastAsset = await prisma.asset.findFirst({
    where: { customAssetId: { startsWith: prefix } },
    orderBy: { customAssetId: 'desc' }
  });

  let sequence = 1;
  if (lastAsset) {
    const lastSequenceStr = lastAsset.customAssetId.replace(prefix, '');
    sequence = parseInt(lastSequenceStr, 10) + 1;
  }

  const customId = `${prefix}${sequence.toString().padStart(3, '0')}`;
  console.log('Generated ID:', customId);

  const asset = await prisma.asset.create({
    data: {
      customAssetId: customId,
      category: 'Electronics',
      description: 'MacBook Pro 16',
      purchaseDate: new Date(),
      purchaseValue: 2500,
      departmentId: hq.id,
      status: 'AVAILABLE'
    }
  });

  console.log('Created Asset:', asset.customAssetId);
}

test().catch(console.error).finally(() => prisma.$disconnect());
