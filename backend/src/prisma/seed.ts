import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const hashedPassword = await bcrypt.hash('Admin@123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@peblo.app' },
    update: {},
    create: {
      email: 'admin@peblo.app',
      username: 'admin',
      password: hashedPassword,
      firstName: 'System',
      lastName: 'Admin',
      role: 'ADMIN',
      isVerified: true,
      workspace: {
        create: {
          name: 'Admin Workspace',
          slug: 'admin-workspace',
        }
      }
    },
    include: { workspace: true }
  });

  console.log(`✅ Admin user created: ${admin.email}`);

  // Create some categories
  if (admin.workspace) {
    const categories = [
      { name: 'Work', color: '#6366f1' },
      { name: 'Personal', color: '#10b981' },
      { name: 'Ideas', color: '#f59e0b' },
      { name: 'Meeting Notes', color: '#ef4444' },
    ];

    for (const cat of categories) {
      await prisma.category.upsert({
        where: { name_workspaceId: { name: cat.name, workspaceId: admin.workspace.id } },
        update: {},
        create: {
          name: cat.name,
          color: cat.color,
          workspaceId: admin.workspace.id
        }
      });
    }
    console.log('✅ Categories created');
  }

  console.log('✨ Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
