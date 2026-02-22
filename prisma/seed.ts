import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // ── 사용자 계정 ──────────────────────────────────────
  const users = [
    { email: 'admin@mes.local',      name: '시스템관리자', password: 'admin1234!', role: 'admin',      department: '시스템' },
    { email: 'manager1@mes.local',   name: '이공장장',     password: 'mgr1234!',   role: 'manager',    department: '생산관리팀' },
    { email: 'operator1@mes.local',  name: '김작업자',     password: 'oper1234!',  role: 'operator',   department: '생산1팀', shift: '1st' as const },
    { email: 'qc1@mes.local',        name: '이품질',       password: 'qc1234!',    role: 'qc',         department: '품질팀' },
  ];
  for (const u of users) {
    const hash = await bcrypt.hash(u.password, 12);
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        email: u.email,
        name: u.name,
        passwordHash: hash,
        role: u.role,
        department: u.department,
        shift: u.shift ?? null,
      },
    });
  }

  // ── 거래처 (식품 유통사) ──────────────────────────────
  const customer = await prisma.customer.upsert({
    where: { code: 'EMART' },
    update: {},
    create: { code: 'EMART', name: '이마트(주)', contact: '식품구매팀', otdTarget: 98 },
  });

  // ── 제품 (식품) ──────────────────────────────────────
  const product = await prisma.product.upsert({
    where: { code: 'SAU-001' },
    update: {},
    create: {
      code: 'SAU-001',
      name: '니즈 불고기 소스 840g',
      category: '소스류',
      unit: '병',
      customerId: customer.id,
      stdCycleSec: 50,
    },
  });

  // ── 설비 (식품 제조) ─────────────────────────────────
  const equipment = await prisma.equipment.upsert({
    where: { code: 'MIX-001' },
    update: {},
    create: {
      code: 'MIX-001',
      name: '대형 배합기 #1 (2,000L)',
      type: 'mixer',
      location: '배합실-1번',
      pmCycleDays: 14,
      lastPmDate: new Date('2026-02-01'),
      status: 'running',
    },
  });

  // ── 공정 (식품 제조 공정) ────────────────────────────
  await prisma.process.upsert({
    where: { code: 'P010' },
    update: {},
    create: {
      code: 'P010', name: '원료 계량', seq: 1,
      productId: product.id,
    },
  });
  await prisma.process.upsert({
    where: { code: 'P020' },
    update: {},
    create: {
      code: 'P020', name: '배합/혼합', seq: 2,
      productId: product.id, equipmentId: equipment.id,
    },
  });
  await prisma.process.upsert({
    where: { code: 'P030' },
    update: {},
    create: { code: 'P030', name: '살균 (85℃/30min)', seq: 3, productId: product.id },
  });
  await prisma.process.upsert({
    where: { code: 'P040' },
    update: {},
    create: { code: 'P040', name: '냉각 (10℃이하)', seq: 4, productId: product.id },
  });
  await prisma.process.upsert({
    where: { code: 'P050' },
    update: {},
    create: { code: 'P050', name: '충전/밀봉', seq: 5, productId: product.id },
  });

  console.log('✅ Seed 완료');
}

main().catch(console.error).finally(() => prisma.$disconnect());
