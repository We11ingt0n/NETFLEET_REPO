import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

/**
 * Seed inicial: 1 empresa demo, roles base do sistema, permissões core
 * e 1 usuário ADMIN para primeiro acesso.
 */
async function main() {
  const company = await prisma.company.upsert({
    where: { cnpj: '00000000000191' },
    update: {},
    create: {
      name: 'NexFleet Demo Transportes LTDA',
      cnpj: '00000000000191',
    },
  });

  const roleNames = ['ADMIN', 'GESTOR', 'MOTORISTA', 'OFICINA', 'ALMOXARIFADO'];
  const roles = await Promise.all(
    roleNames.map((name) =>
      prisma.role.upsert({ where: { name }, update: {}, create: { name } }),
    ),
  );

  const permissionKeys = [
    'fleet:read',
    'fleet:write',
    'maintenance:read',
    'maintenance:write',
    'warehouse:read',
    'warehouse:write',
    'users:manage',
  ];
  const permissions = await Promise.all(
    permissionKeys.map((key) =>
      prisma.permission.upsert({ where: { key }, update: {}, create: { key } }),
    ),
  );

  const adminRole = roles.find((r) => r.name === 'ADMIN')!;
  await Promise.all(
    permissions.map((p) =>
      prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: adminRole.id, permissionId: p.id } },
        update: {},
        create: { roleId: adminRole.id, permissionId: p.id },
      }),
    ),
  );

  const passwordHash = await bcrypt.hash('Admin@123', 10);
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@nexfleet.com' },
    update: {},
    create: {
      name: 'Administrador NexFleet',
      email: 'admin@nexfleet.com',
      passwordHash,
      companyId: company.id,
    },
  });

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: adminUser.id, roleId: adminRole.id } },
    update: {},
    create: { userId: adminUser.id, roleId: adminRole.id },
  });

  console.log('✅ Seed concluído. Login: admin@nexfleet.com / Admin@123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
