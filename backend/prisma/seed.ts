import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const adminEmail = 'admin@gams.com';
  
  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail }
  });

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    await prisma.user.create({
      data: {
        name: 'System Admin',
        email: adminEmail,
        password: hashedPassword,
        role: 'SUPER_ADMIN',
      }
    });
    
    console.log(`Created Super Admin: ${adminEmail} / admin123`);
  } else {
    console.log('Super Admin already exists.');
  }

  // Create a default HQ department
  const hqDept = await prisma.department.findUnique({
    where: { name: 'Headquarters' }
  });

  if (!hqDept) {
     await prisma.department.create({
       data: {
         name: 'Headquarters',
         code: 'HQ',
         location: 'Main Building, Floor 1'
       }
     });
     console.log('Created Headquarters department.');
  } else {
    console.log('Headquarters department already exists.');
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
