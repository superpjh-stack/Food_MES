/**
 * seed-full.mjs — 니즈푸드 전 메뉴 데모 데이터 (식품 도메인 전용)
 * 실행: node prisma/seed-full.mjs
 *
 * ※ 기존 트랜잭션 데이터 전체 삭제 후 새 데이터 10개씩 입력
 * ※ 마스터 데이터(users/customers/products/equipment/materials/processes)는 유지
 */
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
const d = (s) => new Date(s);

// ── 기존 트랜잭션 데이터 전체 삭제 ──────────────────────────────────────────
async function clearAll() {
  console.log('🗑️  기존 데이터 삭제 중...');
  // FK 역순으로 삭제
  await prisma.recipeIngredient.deleteMany();
  await prisma.recipe.deleteMany();
  await prisma.ccpMonitoring.deleteMany();
  await prisma.haccpPlan.deleteMany();
  await prisma.hygieneCheck.deleteMany();
  await prisma.foreignBodyReport.deleteMany();
  await prisma.allergenCode.deleteMany();
  await prisma.commonCode.deleteMany();
  await prisma.interfaceDevice.deleteMany();
  await prisma.systemLog.deleteMany();
  await prisma.lotTraceability.deleteMany();
  await prisma.inventoryMovement.deleteMany();
  await prisma.inventory.deleteMany();
  await prisma.shipment.deleteMany();
  await prisma.nonconformanceReport.deleteMany();
  await prisma.defectLog.deleteMany();
  await prisma.spcMeasurement.deleteMany();
  await prisma.inspectionRecord.deleteMany();
  await prisma.productionLog.deleteMany();
  await prisma.maintenanceRecord.deleteMany();
  await prisma.equipmentLog.deleteMany();
  await prisma.contractDocument.deleteMany();
  await prisma.customerRequirement.deleteMany();
  await prisma.salesOrder.deleteMany();
  await prisma.workOrder.deleteMany();
  console.log('✅ 기존 데이터 삭제 완료\n');
}

async function main() {
  await clearAll();
  console.log('🌱 니즈푸드 데모 데이터 입력 시작...\n');

  // ── 마스터 데이터 로드 ──────────────────────────────────────────────────────
  const admin     = await prisma.user.findUnique({ where: { email: 'admin@mes.local' } });
  const manager   = await prisma.user.findUnique({ where: { email: 'manager@mes.local' } });
  const operator1 = await prisma.user.findUnique({ where: { email: 'operator1@mes.local' } });
  const operator2 = await prisma.user.findUnique({ where: { email: 'operator2@mes.local' } });
  const qc1       = await prisma.user.findUnique({ where: { email: 'qc1@mes.local' } });
  const qc2       = await prisma.user.findUnique({ where: { email: 'qc2@mes.local' } });

  if (!admin || !manager || !operator1 || !qc1) {
    throw new Error('기본 사용자가 없습니다. 먼저 seed-kwangsung.mjs 를 실행하세요.');
  }

  const allCustomers = await prisma.customer.findMany();
  const allProducts  = await prisma.product.findMany();
  const allEquip     = await prisma.equipment.findMany();
  const allMaterials = await prisma.material.findMany();
  const allProcesses = await prisma.process.findMany({ include: { product: true, equipment: true } });

  const cust  = Object.fromEntries(allCustomers.map(c => [c.code, c]));
  const prod  = Object.fromEntries(allProducts.map(p => [p.code, p]));
  const equip = Object.fromEntries(allEquip.map(e => [e.code, e]));
  const mat   = Object.fromEntries(allMaterials.map(m => [m.code, m]));
  const proc  = Object.fromEntries(allProcesses.map(p => [p.code, p]));

  // ── 1. 공통코드 (10개) ────────────────────────────────────────────────────
  const commonCodes = [
    { groupCode: 'UNIT',     groupName: '단위',       code: 'KG',   codeName: '킬로그램', sortOrder: 1 },
    { groupCode: 'UNIT',     groupName: '단위',       code: 'L',    codeName: '리터',     sortOrder: 2 },
    { groupCode: 'UNIT',     groupName: '단위',       code: 'EA',   codeName: '개',       sortOrder: 3 },
    { groupCode: 'UNIT',     groupName: '단위',       code: 'BOX',  codeName: '박스',     sortOrder: 4 },
    { groupCode: 'MAT_TYPE', groupName: '원료유형',   code: 'RAW',  codeName: '주원료',   sortOrder: 1 },
    { groupCode: 'MAT_TYPE', groupName: '원료유형',   code: 'SUB',  codeName: '부재료',   sortOrder: 2 },
    { groupCode: 'MAT_TYPE', groupName: '원료유형',   code: 'PKG',  codeName: '포장재',   sortOrder: 3 },
    { groupCode: 'SHIFT',    groupName: '교대구분',   code: '1ST',  codeName: '1교대(주간)', sortOrder: 1 },
    { groupCode: 'SHIFT',    groupName: '교대구분',   code: '2ND',  codeName: '2교대(야간)', sortOrder: 2 },
    { groupCode: 'PROD_CAT', groupName: '제품분류',   code: 'SAUCE',codeName: '소스/장류', sortOrder: 1 },
  ];
  for (const c of commonCodes) {
    await prisma.commonCode.create({ data: c });
  }
  console.log(`✅ 공통코드 ${commonCodes.length}개`);

  // ── 2. 인터페이스 장치 (10개) ─────────────────────────────────────────────
  const ifaces = [
    { name: '배합실 바코드 리더 #1',    devType: 'barcode_reader', protocol: 'serial', host: null,            port: null, description: '배합기 MIX-001 투입 바코드' },
    { name: '배합실 바코드 리더 #2',    devType: 'barcode_reader', protocol: 'serial', host: null,            port: null, description: '배합기 MIX-002 투입 바코드' },
    { name: '살균기 PLC #1 (PAS-001)', devType: 'plc',            protocol: 'modbus', host: '192.168.1.10',  port: 502,  description: '플레이트 살균기 #1 PLC' },
    { name: '살균기 PLC #2 (PAS-002)', devType: 'plc',            protocol: 'modbus', host: '192.168.1.11',  port: 502,  description: '플레이트 살균기 #2 PLC' },
    { name: '레토르트 PLC (RTT-001)',   devType: 'plc',            protocol: 'opc_ua', host: '192.168.1.20',  port: 4840, description: '레토르트 살균기 OPC-UA' },
    { name: '충전기 PLC #1 (FIL-001)', devType: 'plc',            protocol: 'modbus', host: '192.168.1.30',  port: 502,  description: '자동충전기 #1 PLC' },
    { name: '금속검출기 인터페이스',    devType: 'sensor',         protocol: 'tcp',    host: '192.168.1.40',  port: 9000, description: '금속검출기 MTL-001 데이터 수집' },
    { name: 'X-RAY 이물검출 인터페이스',devType: 'sensor',         protocol: 'tcp',    host: '192.168.1.41',  port: 9001, description: 'X-RAY 이물검출기 XRY-001' },
    { name: '냉장창고 온습도 센서',     devType: 'sensor',         protocol: 'mqtt',   host: '192.168.1.100', port: 1883, description: '냉장창고 REF-001 환경 모니터링' },
    { name: '출하창고 RFID 리더',       devType: 'rfid',           protocol: 'tcp',    host: '192.168.1.50',  port: 9002, description: '완제품 출하창고 RFID' },
  ];
  for (const iface of ifaces) {
    await prisma.interfaceDevice.create({ data: iface });
  }
  console.log(`✅ 인터페이스 장치 ${ifaces.length}개`);

  // ── 3. 알레르기 코드 (10개) ───────────────────────────────────────────────
  const allergens = [
    { code: 'ALG-001', name: '대두(콩)',  nameEn: 'Soybean' },
    { code: 'ALG-002', name: '밀',        nameEn: 'Wheat' },
    { code: 'ALG-003', name: '우유',      nameEn: 'Milk' },
    { code: 'ALG-004', name: '계란',      nameEn: 'Egg' },
    { code: 'ALG-005', name: '땅콩',      nameEn: 'Peanut' },
    { code: 'ALG-006', name: '새우',      nameEn: 'Shrimp' },
    { code: 'ALG-007', name: '게',        nameEn: 'Crab' },
    { code: 'ALG-008', name: '돼지고기', nameEn: 'Pork' },
    { code: 'ALG-009', name: '복숭아',   nameEn: 'Peach' },
    { code: 'ALG-010', name: '토마토',   nameEn: 'Tomato' },
  ];
  for (const a of allergens) {
    await prisma.allergenCode.create({ data: a });
  }
  console.log(`✅ 알레르기 코드 ${allergens.length}개`);

  // ── 4. 수주 (SalesOrder, 10개) ────────────────────────────────────────────
  const soData = [
    { soNo: 'SO-20260201-001', custCode: 'EMART',    prodCode: 'SRC-001', orderedQty: 10000, dueDate: d('2026-02-28'), status: 'completed' },
    { soNo: 'SO-20260201-002', custCode: 'EMART',    prodCode: 'SAU-001', orderedQty: 8000,  dueDate: d('2026-02-28'), status: 'completed' },
    { soNo: 'SO-20260203-001', custCode: 'LOTTE',    prodCode: 'SRC-003', orderedQty: 6000,  dueDate: d('2026-03-05'), status: 'in_production' },
    { soNo: 'SO-20260205-001', custCode: 'EMART',    prodCode: 'DRS-001', orderedQty: 4000,  dueDate: d('2026-03-08'), status: 'completed' },
    { soNo: 'SO-20260208-001', custCode: 'LOTTE',    prodCode: 'SAU-002', orderedQty: 5000,  dueDate: d('2026-03-12'), status: 'in_production' },
    { soNo: 'SO-20260210-001', custCode: 'HOMEPLUS', prodCode: 'SRC-002', orderedQty: 3000,  dueDate: d('2026-03-15'), status: 'in_production' },
    { soNo: 'SO-20260212-001', custCode: 'COUPANG',  prodCode: 'RTE-001', orderedQty: 2000,  dueDate: d('2026-03-18'), status: 'in_production' },
    { soNo: 'SO-20260215-001', custCode: 'COUPANG',  prodCode: 'SAU-003', orderedQty: 4000,  dueDate: d('2026-03-22'), status: 'confirmed' },
    { soNo: 'SO-20260218-001', custCode: 'LOTTE',    prodCode: 'DRS-002', orderedQty: 3000,  dueDate: d('2026-03-28'), status: 'confirmed' },
    { soNo: 'SO-20260220-001', custCode: 'HYUNDAI',  prodCode: 'RTE-002', orderedQty: 1500,  dueDate: d('2026-04-05'), status: 'received' },
  ];
  for (const so of soData) {
    await prisma.salesOrder.create({
      data: {
        soNo:        so.soNo,
        customerId:  cust[so.custCode].id,
        productId:   prod[so.prodCode].id,
        orderedQty:  so.orderedQty,
        dueDate:     so.dueDate,
        status:      so.status,
        createdById: manager.id,
      },
    });
  }
  console.log(`✅ 수주 ${soData.length}개`);

  // ── 5. 작업지시 (WorkOrder, 10개) ─────────────────────────────────────────
  const woData = [
    { woNo: 'WO-20260201-001', prodCode: 'SRC-001', custCode: 'EMART',    qty: 5000, pQty: 5000, dQty: 18, status: 'completed',   ps: d('2026-02-03 08:00'), pe: d('2026-02-05 17:00'), as: d('2026-02-03 08:10'), ae: d('2026-02-05 16:40'), due: d('2026-02-28'), pri: 1 },
    { woNo: 'WO-20260201-002', prodCode: 'SAU-001', custCode: 'EMART',    qty: 4000, pQty: 4000, dQty: 12, status: 'completed',   ps: d('2026-02-03 08:00'), pe: d('2026-02-04 17:00'), as: d('2026-02-03 08:15'), ae: d('2026-02-04 17:00'), due: d('2026-02-28'), pri: 1 },
    { woNo: 'WO-20260203-001', prodCode: 'SRC-003', custCode: 'LOTTE',    qty: 3000, pQty: 3000, dQty: 8,  status: 'completed',   ps: d('2026-02-05 08:00'), pe: d('2026-02-07 17:00'), as: d('2026-02-05 08:00'), ae: d('2026-02-07 16:30'), due: d('2026-03-05'), pri: 2 },
    { woNo: 'WO-20260205-001', prodCode: 'DRS-001', custCode: 'EMART',    qty: 2000, pQty: 2000, dQty: 6,  status: 'completed',   ps: d('2026-02-08 08:00'), pe: d('2026-02-09 17:00'), as: d('2026-02-08 08:05'), ae: d('2026-02-09 17:00'), due: d('2026-03-08'), pri: 2 },
    { woNo: 'WO-20260208-001', prodCode: 'SAU-002', custCode: 'LOTTE',    qty: 2500, pQty: 1800, dQty: 10, status: 'in_progress', ps: d('2026-02-12 08:00'), pe: d('2026-02-14 17:00'), as: d('2026-02-12 08:00'), ae: null,                  due: d('2026-03-12'), pri: 3 },
    { woNo: 'WO-20260210-001', prodCode: 'SRC-002', custCode: 'HOMEPLUS', qty: 1500, pQty: 900,  dQty: 5,  status: 'in_progress', ps: d('2026-02-14 08:00'), pe: d('2026-02-16 17:00'), as: d('2026-02-14 08:00'), ae: null,                  due: d('2026-03-15'), pri: 3 },
    { woNo: 'WO-20260212-001', prodCode: 'RTE-001', custCode: 'COUPANG',  qty: 1000, pQty: 400,  dQty: 8,  status: 'in_progress', ps: d('2026-02-17 08:00'), pe: d('2026-02-20 17:00'), as: d('2026-02-17 08:00'), ae: null,                  due: d('2026-03-18'), pri: 4 },
    { woNo: 'WO-20260215-001', prodCode: 'SAU-003', custCode: 'COUPANG',  qty: 2000, pQty: 0,    dQty: 0,  status: 'issued',      ps: d('2026-02-24 08:00'), pe: d('2026-02-25 17:00'), as: null,                  ae: null,                  due: d('2026-03-22'), pri: 4 },
    { woNo: 'WO-20260218-001', prodCode: 'DRS-002', custCode: 'LOTTE',    qty: 1500, pQty: 0,    dQty: 0,  status: 'issued',      ps: d('2026-02-26 08:00'), pe: d('2026-02-27 17:00'), as: null,                  ae: null,                  due: d('2026-03-28'), pri: 5 },
    { woNo: 'WO-20260220-001', prodCode: 'RTE-002', custCode: 'HYUNDAI',  qty: 750,  pQty: 0,    dQty: 0,  status: 'draft',       ps: d('2026-03-03 08:00'), pe: d('2026-03-05 17:00'), as: null,                  ae: null,                  due: d('2026-04-05'), pri: 5 },
  ];
  for (const wo of woData) {
    await prisma.workOrder.create({
      data: {
        woNo: wo.woNo, productId: prod[wo.prodCode].id, customerId: cust[wo.custCode].id,
        plannedQty: wo.qty, producedQty: wo.pQty, defectQty: wo.dQty, status: wo.status,
        plannedStart: wo.ps, plannedEnd: wo.pe, actualStart: wo.as, actualEnd: wo.ae,
        dueDate: wo.due, priority: wo.pri, createdById: manager.id,
      },
    });
  }
  const woMap = Object.fromEntries((await prisma.workOrder.findMany()).map(w => [w.woNo, w]));
  console.log(`✅ 작업지시 ${woData.length}개`);

  // ── 6. 생산 로그 (ProductionLog, 10개) ────────────────────────────────────
  const plData = [
    { woNo: 'WO-20260201-001', procCode: 'P-SRC001-020', equipCode: 'MIX-001', op: operator1, lotNo: 'LOT-SRC001-260203001', pQty: 2500, gQty: 2492, dQty: 8,  s: d('2026-02-03 08:10'), e: d('2026-02-03 17:00'), cyc: 42 },
    { woNo: 'WO-20260201-001', procCode: 'P-SRC001-020', equipCode: 'MIX-001', op: operator1, lotNo: 'LOT-SRC001-260204001', pQty: 2500, gQty: 2490, dQty: 10, s: d('2026-02-04 08:00'), e: d('2026-02-04 17:00'), cyc: 42 },
    { woNo: 'WO-20260201-002', procCode: 'P-SAU001-020', equipCode: 'MIX-001', op: operator2, lotNo: 'LOT-SAU001-260203001', pQty: 2000, gQty: 1996, dQty: 4,  s: d('2026-02-03 08:15'), e: d('2026-02-03 17:00'), cyc: 50 },
    { woNo: 'WO-20260201-002', procCode: 'P-SAU001-020', equipCode: 'MIX-001', op: operator2, lotNo: 'LOT-SAU001-260204001', pQty: 2000, gQty: 1992, dQty: 8,  s: d('2026-02-04 08:00'), e: d('2026-02-04 17:00'), cyc: 50 },
    { woNo: 'WO-20260203-001', procCode: 'P-SRC003-020', equipCode: 'MIX-002', op: operator1, lotNo: 'LOT-SRC003-260205001', pQty: 1500, gQty: 1496, dQty: 4,  s: d('2026-02-05 08:00'), e: d('2026-02-05 17:00'), cyc: 40 },
    { woNo: 'WO-20260203-001', procCode: 'P-SRC003-020', equipCode: 'MIX-002', op: operator1, lotNo: 'LOT-SRC003-260206001', pQty: 1500, gQty: 1498, dQty: 2,  s: d('2026-02-06 08:00'), e: d('2026-02-06 17:00'), cyc: 40 },
    { woNo: 'WO-20260205-001', procCode: 'P-SAU001-020', equipCode: 'MIX-001', op: operator2, lotNo: 'LOT-DRS001-260208001', pQty: 1000, gQty: 998,  dQty: 2,  s: d('2026-02-08 08:05'), e: d('2026-02-08 17:00'), cyc: 42 },
    { woNo: 'WO-20260205-001', procCode: 'P-SAU001-020', equipCode: 'MIX-001', op: operator2, lotNo: 'LOT-DRS001-260209001', pQty: 1000, gQty: 996,  dQty: 4,  s: d('2026-02-09 08:00'), e: d('2026-02-09 17:00'), cyc: 42 },
    { woNo: 'WO-20260208-001', procCode: 'P-SAU001-020', equipCode: 'MIX-002', op: operator1, lotNo: 'LOT-SAU002-260212001', pQty: 900,  gQty: 895,  dQty: 5,  s: d('2026-02-12 08:00'), e: d('2026-02-12 17:00'), cyc: 50 },
    { woNo: 'WO-20260212-001', procCode: 'P-RTE001-020', equipCode: 'MIX-003', op: operator1, lotNo: 'LOT-RTE001-260217001', pQty: 400,  gQty: 393,  dQty: 7,  s: d('2026-02-17 08:00'), e: d('2026-02-17 17:00'), cyc: 120 },
  ];
  const savedLogs = [];
  for (const pl of plData) {
    const log = await prisma.productionLog.create({
      data: {
        workOrderId: woMap[pl.woNo].id, processId: proc[pl.procCode].id,
        equipmentId: equip[pl.equipCode].id, operatorId: pl.op.id,
        lotNo: pl.lotNo, plannedQty: pl.pQty, goodQty: pl.gQty, defectQty: pl.dQty,
        startTime: pl.s, endTime: pl.e, cycleTimeSec: pl.cyc,
      },
    });
    savedLogs.push(log);
  }
  console.log(`✅ 생산 로그 ${plData.length}개`);

  // ── 7. 불량 로그 (DefectLog, 10개) ──────────────────────────────────────
  const defData = [
    { logIdx: 0,  code: 'DF-001', name: '점도 이탈',         disp: 'rework',    cause: '배합비율 오차',         action: '배합비 재계량 후 재작업' },
    { logIdx: 1,  code: 'DF-002', name: '이물 혼입 (금속)',  disp: 'scrap',     cause: '배합기 부품 마모',       action: '배합기 내부 점검 및 교체' },
    { logIdx: 2,  code: 'DF-003', name: '살균 온도 미달',    disp: 'rework',    cause: '살균기 온도 오차',       action: '재살균 처리 후 미생물 검사' },
    { logIdx: 3,  code: 'DF-004', name: '내용량 부족',       disp: 'rework',    cause: '충전기 노즐 마모',       action: '노즐 교체 후 재충전' },
    { logIdx: 4,  code: 'DF-005', name: '밀봉 불량',         disp: 'scrap',     cause: '캡핑기 압력 부족',       action: '캡핑기 압력 조정' },
    { logIdx: 5,  code: 'DF-006', name: '색상 이상',         disp: 'use_as_is', cause: '원료 로트 편차',         action: '원료 교체 후 색도 재측정' },
    { logIdx: 6,  code: 'DF-007', name: 'pH 기준 이탈',      disp: 'rework',    cause: '식초 투입량 오차',       action: 'pH 조정 후 재검사' },
    { logIdx: 7,  code: 'DF-008', name: '라벨 부착 불량',    disp: 'rework',    cause: '라벨기 부착롤 마모',     action: '라벨기 롤 교체' },
    { logIdx: 8,  code: 'DF-009', name: '포장 파손',         disp: 'scrap',     cause: '포장기 압력 과다',       action: '포장기 압력 감소 조정' },
    { logIdx: 9,  code: 'DF-010', name: '레토르트 F0 미달',  disp: 'rework',    cause: '레토르트 온도 이탈',     action: '재살균 후 무균시험 실시' },
  ];
  for (let i = 0; i < defData.length && i < savedLogs.length; i++) {
    const def = defData[i];
    if (savedLogs[i].defectQty > 0) {
      await prisma.defectLog.create({
        data: {
          productionLogId: savedLogs[i].id,
          defectCode: def.code, defectName: def.name,
          qty: savedLogs[i].defectQty, disposition: def.disp,
          rootCause: def.cause, correctiveAction: def.action,
          createdById: qc1.id,
        },
      });
    }
  }
  console.log(`✅ 불량 로그 ${defData.length}개`);

  // ── 8. 검사 기록 (InspectionRecord, 10개) ────────────────────────────────
  const inspData = [
    { woNo: 'WO-20260201-001', procCode: 'P-SRC001-030', type: 'incoming',   lotNo: 'LOT-SRC001-260203001', sQty: 50, pQty: 50, fQty: 0, result: 'pass', date: d('2026-02-03 07:30') },
    { woNo: 'WO-20260201-001', procCode: 'P-SRC001-030', type: 'in_process', lotNo: 'LOT-SRC001-260203001', sQty: 30, pQty: 28, fQty: 2, result: 'fail', date: d('2026-02-03 13:00') },
    { woNo: 'WO-20260201-001', procCode: 'P-SRC001-030', type: 'outgoing',   lotNo: 'LOT-SRC001-260204001', sQty: 50, pQty: 50, fQty: 0, result: 'pass', date: d('2026-02-05 14:00') },
    { woNo: 'WO-20260201-002', procCode: 'P-SAU001-030', type: 'incoming',   lotNo: 'LOT-SAU001-260203001', sQty: 50, pQty: 50, fQty: 0, result: 'pass', date: d('2026-02-03 07:30') },
    { woNo: 'WO-20260201-002', procCode: 'P-SAU001-030', type: 'outgoing',   lotNo: 'LOT-SAU001-260204001', sQty: 50, pQty: 49, fQty: 1, result: 'pass', date: d('2026-02-04 15:30') },
    { woNo: 'WO-20260203-001', procCode: 'P-SRC003-030', type: 'incoming',   lotNo: 'LOT-SRC003-260205001', sQty: 30, pQty: 30, fQty: 0, result: 'pass', date: d('2026-02-05 07:30') },
    { woNo: 'WO-20260203-001', procCode: 'P-SRC003-030', type: 'in_process', lotNo: 'LOT-SRC003-260205001', sQty: 20, pQty: 18, fQty: 2, result: 'fail', date: d('2026-02-05 13:00') },
    { woNo: 'WO-20260205-001', procCode: 'P-SAU001-030', type: 'incoming',   lotNo: 'LOT-DRS001-260208001', sQty: 30, pQty: 30, fQty: 0, result: 'pass', date: d('2026-02-08 07:30') },
    { woNo: 'WO-20260208-001', procCode: 'P-SAU001-030', type: 'incoming',   lotNo: 'LOT-SAU002-260212001', sQty: 20, pQty: 19, fQty: 1, result: 'pass', date: d('2026-02-12 07:30') },
    { woNo: 'WO-20260212-001', procCode: 'P-RTE001-040', type: 'in_process', lotNo: 'LOT-RTE001-260217001', sQty: 15, pQty: 14, fQty: 1, result: 'pass', date: d('2026-02-17 14:00') },
  ];
  const savedInsp = [];
  for (const ins of inspData) {
    const record = await prisma.inspectionRecord.create({
      data: {
        type: ins.type, workOrderId: woMap[ins.woNo].id, lotNo: ins.lotNo,
        processId: proc[ins.procCode]?.id, inspectorId: qc1.id,
        sampleQty: ins.sQty, passQty: ins.pQty, failQty: ins.fQty,
        result: ins.result, inspectionDate: ins.date,
      },
    });
    savedInsp.push({ record, data: ins });
  }
  console.log(`✅ 검사 기록 ${inspData.length}개`);

  // ── 9. NCR (10개) ────────────────────────────────────────────────────────
  const failedInsp = savedInsp.filter(i => i.data.result === 'fail');
  const baseInspId = failedInsp[0]?.record.id ?? savedInsp[0]?.record.id;
  if (baseInspId) {
    const ncrData = [
      { ncrNo: 'NCR-20260203-001', inspIdx: 0, disp: '고추장 점도 기준 이탈 — 재배합 후 재검사 합격', status: 'closed' },
      { ncrNo: 'NCR-20260205-001', inspIdx: 1, disp: '간장 살균 온도 미달 2건 — 재살균 후 무균검사 실시', status: 'in_review' },
      { ncrNo: 'NCR-20260208-001', inspIdx: 0, disp: '고추장 내용량 부족 — 충전기 노즐 교체 완료', status: 'closed' },
      { ncrNo: 'NCR-20260210-001', inspIdx: 1, disp: '불고기소스 색도 이상 — 원료 로트 교체 조치', status: 'open' },
      { ncrNo: 'NCR-20260212-001', inspIdx: 0, disp: '간장 pH 기준 이탈 — pH 조정 후 재검사 중', status: 'in_review' },
      { ncrNo: 'NCR-20260214-001', inspIdx: 1, disp: '데리야끼소스 밀봉 불량 3건 — 캡핑기 긴급 점검', status: 'open' },
      { ncrNo: 'NCR-20260215-001', inspIdx: 0, disp: '된장 이물 의심 — 전수 금속검출 실시', status: 'closed' },
      { ncrNo: 'NCR-20260217-001', inspIdx: 1, disp: '순두부찌개 레토르트 F0 미달 — 재살균 후 무균시험', status: 'in_review' },
      { ncrNo: 'NCR-20260218-001', inspIdx: 0, disp: '참깨드레싱 라벨 부착 불량 — 라벨기 롤 교체 완료', status: 'closed' },
      { ncrNo: 'NCR-20260220-001', inspIdx: 1, disp: '굴소스 포장 파손 발생 — 포장기 압력 재설정', status: 'open' },
    ];
    for (let i = 0; i < ncrData.length; i++) {
      const ncr = ncrData[i];
      const inspId = failedInsp[i % Math.max(failedInsp.length, 1)]?.record.id ?? baseInspId;
      await prisma.nonconformanceReport.create({
        data: {
          ncrNo: ncr.ncrNo, inspectionId: inspId, disposition: ncr.disp, status: ncr.status,
          approverId:  ncr.status === 'closed' ? manager.id : null,
          approvedAt:  ncr.status === 'closed' ? d('2026-02-10 10:00') : null,
        },
      });
    }
    console.log(`✅ NCR 10개`);
  }

  // ── 10. SPC 측정 (10개) ───────────────────────────────────────────────────
  const spcProc  = proc['P-SRC001-030'];
  const spcEquip = equip['PAS-001'];
  const spcWo    = woMap['WO-20260201-001'];
  if (spcProc && spcEquip && spcWo) {
    const spcVals = [4.82, 4.91, 4.78, 4.95, 4.88, 4.72, 4.98, 4.85, 4.90, 4.76];
    for (let i = 0; i < spcVals.length; i++) {
      const measuredAt = new Date('2026-02-03T08:00:00');
      measuredAt.setMinutes(i * 20);
      await prisma.spcMeasurement.create({
        data: {
          workOrderId: spcWo.id, processId: spcProc.id, equipmentId: spcEquip.id,
          operatorId: operator1.id, characteristic: 'pH',
          usl: 5.0, lsl: 4.6, nominal: 4.8,
          measuredValue: spcVals[i], measuredAt, subgroupNo: i + 1,
        },
      });
    }
    console.log(`✅ SPC 측정 10개 (pH 관리도)`);
  }

  // ── 11. 유지보수 (MaintenanceRecord, 10개) ────────────────────────────────
  const maintData = [
    { equipCode: 'MIX-001', type: 'pm',         desc: '배합기 #1 날개 점검 및 베어링 윤활',       s: d('2026-02-01 08:00'), e: d('2026-02-01 10:00'), cost: 80000  },
    { equipCode: 'MIX-002', type: 'pm',         desc: '배합기 #2 날개 점검 및 베어링 윤활',       s: d('2026-02-01 10:00'), e: d('2026-02-01 12:00'), cost: 80000  },
    { equipCode: 'PAS-001', type: 'pm',         desc: '살균기 #1 플레이트 세척 및 가스켓 교체',   s: d('2026-02-02 08:00'), e: d('2026-02-02 12:00'), cost: 200000 },
    { equipCode: 'PAS-002', type: 'pm',         desc: '살균기 #2 플레이트 세척',                  s: d('2026-02-02 13:00'), e: d('2026-02-02 17:00'), cost: 150000 },
    { equipCode: 'FIL-001', type: 'pm',         desc: '충전기 #1 노즐 세척 및 점검',              s: d('2026-02-03 06:00'), e: d('2026-02-03 08:00'), cost: 60000  },
    { equipCode: 'MTL-001', type: 'pm',         desc: '금속검출기 테스트피스 교정 확인',          s: d('2026-02-05 06:00'), e: d('2026-02-05 07:00'), cost: 0      },
    { equipCode: 'XRY-001', type: 'pm',         desc: 'X-RAY 검출기 감도 교정 및 필터 청소',     s: d('2026-02-07 06:00'), e: d('2026-02-07 09:00'), cost: 120000 },
    { equipCode: 'RTT-001', type: 'pm',         desc: '레토르트 밸브 및 온도센서 교정',           s: d('2026-02-10 08:00'), e: d('2026-02-10 12:00'), cost: 180000 },
    { equipCode: 'FIL-002', type: 'corrective', desc: '파우치 충전기 노즐 막힘 — 긴급 세척',     s: d('2026-02-12 14:00'), e: d('2026-02-12 16:00'), cost: 50000  },
    { equipCode: 'PKG-001', type: 'pm',         desc: '포장기 #1 컨베이어 벨트 교체',            s: d('2026-02-15 08:00'), e: d('2026-02-15 11:00'), cost: 90000  },
  ];
  for (const mt of maintData) {
    await prisma.maintenanceRecord.create({
      data: {
        equipmentId: equip[mt.equipCode].id, type: mt.type, description: mt.desc,
        technicianId: manager.id, startTime: mt.s, endTime: mt.e, cost: mt.cost,
        nextPmDate: new Date(mt.s.getTime() + 14 * 24 * 60 * 60 * 1000),
      },
    });
  }
  console.log(`✅ 유지보수 ${maintData.length}개`);

  // ── 12. 설비 가동 로그 (EquipmentLog, 10개) ───────────────────────────────
  const eqLogData = [
    { equipCode: 'MIX-001', logDate: d('2026-02-03'), shift: '1st', pMin: 480, aMin: 475, bdMin: 0,  stMin: 5,  pQty: 2500, aQty: 2492, gQty: 2484 },
    { equipCode: 'MIX-001', logDate: d('2026-02-04'), shift: '1st', pMin: 480, aMin: 470, bdMin: 0,  stMin: 10, pQty: 2500, aQty: 2490, gQty: 2480 },
    { equipCode: 'MIX-002', logDate: d('2026-02-05'), shift: '1st', pMin: 480, aMin: 480, bdMin: 0,  stMin: 0,  pQty: 1500, aQty: 1498, gQty: 1494 },
    { equipCode: 'MIX-002', logDate: d('2026-02-06'), shift: '1st', pMin: 480, aMin: 475, bdMin: 0,  stMin: 5,  pQty: 1500, aQty: 1498, gQty: 1496 },
    { equipCode: 'PAS-001', logDate: d('2026-02-03'), shift: '1st', pMin: 480, aMin: 478, bdMin: 0,  stMin: 2,  pQty: 2500, aQty: 2495, gQty: 2490 },
    { equipCode: 'PAS-002', logDate: d('2026-02-05'), shift: '1st', pMin: 480, aMin: 480, bdMin: 0,  stMin: 0,  pQty: 1500, aQty: 1498, gQty: 1496 },
    { equipCode: 'RTT-001', logDate: d('2026-02-17'), shift: '1st', pMin: 480, aMin: 460, bdMin: 0,  stMin: 20, pQty: 400,  aQty: 393,  gQty: 388  },
    { equipCode: 'FIL-001', logDate: d('2026-02-03'), shift: '1st', pMin: 480, aMin: 475, bdMin: 5,  stMin: 0,  pQty: 2500, aQty: 2490, gQty: 2488 },
    { equipCode: 'MTL-001', logDate: d('2026-02-03'), shift: '1st', pMin: 480, aMin: 480, bdMin: 0,  stMin: 0,  pQty: 5000, aQty: 4995, gQty: 4993 },
    { equipCode: 'PKG-001', logDate: d('2026-02-03'), shift: '1st', pMin: 480, aMin: 480, bdMin: 0,  stMin: 0,  pQty: 5000, aQty: 4992, gQty: 4992 },
  ];
  for (const el of eqLogData) {
    await prisma.equipmentLog.create({
      data: {
        equipmentId: equip[el.equipCode].id, logDate: el.logDate, shift: el.shift,
        plannedTimeMin: el.pMin, actualTimeMin: el.aMin,
        breakdownMin: el.bdMin, setupMin: el.stMin,
        plannedQty: el.pQty, actualQty: el.aQty, goodQty: el.gQty,
      },
    });
  }
  console.log(`✅ 설비 가동 로그 ${eqLogData.length}개`);

  // ── 13. LOT 추적 (LotTraceability, 10개) ────────────────────────────────
  const lotData = [
    { lotNo: 'LOT-SRC001-260203001', matCode: 'RM-001', matLot: 'ML-RM001-2602001', woNo: 'WO-20260201-001', prodCode: 'SRC-001', qty: 2492, status: 'shipped'   },
    { lotNo: 'LOT-SRC001-260204001', matCode: 'RM-001', matLot: 'ML-RM001-2602001', woNo: 'WO-20260201-001', prodCode: 'SRC-001', qty: 2490, status: 'shipped'   },
    { lotNo: 'LOT-SAU001-260203001', matCode: 'RM-004', matLot: 'ML-RM004-2602001', woNo: 'WO-20260201-002', prodCode: 'SAU-001', qty: 1996, status: 'shipped'   },
    { lotNo: 'LOT-SAU001-260204001', matCode: 'RM-004', matLot: 'ML-RM004-2602001', woNo: 'WO-20260201-002', prodCode: 'SAU-001', qty: 1992, status: 'available' },
    { lotNo: 'LOT-SRC003-260205001', matCode: 'RM-004', matLot: 'ML-RM004-2602002', woNo: 'WO-20260203-001', prodCode: 'SRC-003', qty: 1496, status: 'shipped'   },
    { lotNo: 'LOT-SRC003-260206001', matCode: 'RM-004', matLot: 'ML-RM004-2602002', woNo: 'WO-20260203-001', prodCode: 'SRC-003', qty: 1498, status: 'available' },
    { lotNo: 'LOT-DRS001-260208001', matCode: 'RM-007', matLot: 'ML-RM007-2602001', woNo: 'WO-20260205-001', prodCode: 'DRS-001', qty: 998,  status: 'available' },
    { lotNo: 'LOT-DRS001-260209001', matCode: 'RM-007', matLot: 'ML-RM007-2602001', woNo: 'WO-20260205-001', prodCode: 'DRS-001', qty: 996,  status: 'available' },
    { lotNo: 'LOT-SAU002-260212001', matCode: 'RM-004', matLot: 'ML-RM004-2602003', woNo: 'WO-20260208-001', prodCode: 'SAU-002', qty: 895,  status: 'wip'       },
    { lotNo: 'LOT-RTE001-260217001', matCode: 'RM-012', matLot: 'ML-RM012-2602001', woNo: 'WO-20260212-001', prodCode: 'RTE-001', qty: 393,  status: 'wip'       },
  ];
  for (const lot of lotData) {
    await prisma.lotTraceability.create({
      data: {
        lotNo: lot.lotNo, materialId: mat[lot.matCode].id, materialLot: lot.matLot,
        workOrderId: woMap[lot.woNo].id, productId: prod[lot.prodCode].id,
        qty: lot.qty, status: lot.status,
      },
    });
  }
  console.log(`✅ LOT 추적 ${lotData.length}개`);

  // ── 14. 재고 (Inventory, 10개) ────────────────────────────────────────────
  const invData = [
    { prodCode: 'SRC-001', matCode: null, qty: 460,  location: '완제품창고-A1', status: 'available' },
    { prodCode: 'SAU-001', matCode: null, qty: 1992, location: '완제품창고-A2', status: 'available' },
    { prodCode: 'SRC-003', matCode: null, qty: 2994, location: '완제품창고-A3', status: 'available' },
    { prodCode: 'DRS-001', matCode: null, qty: 1994, location: '완제품창고-A4', status: 'available' },
    { prodCode: 'SAU-002', matCode: null, qty: 895,  location: '반제품창고-B1', status: 'available' },
    { prodCode: 'RTE-001', matCode: null, qty: 393,  location: '반제품창고-B2', status: 'available' },
    { prodCode: null, matCode: 'RM-001', qty: 820,  location: '원료창고-C1', status: 'available' },
    { prodCode: null, matCode: 'RM-002', qty: 1540, location: '원료창고-C2', status: 'available' },
    { prodCode: null, matCode: 'RM-004', qty: 680,  location: '원료창고-C3', status: 'available' },
    { prodCode: null, matCode: 'RM-007', qty: 245,  location: '원료창고-C4', status: 'available' },
  ];
  const savedInvIds = [];
  for (const iv of invData) {
    const inv = await prisma.inventory.create({
      data: {
        productId:  iv.prodCode ? prod[iv.prodCode].id : null,
        materialId: iv.matCode  ? mat[iv.matCode].id  : null,
        qty: iv.qty, location: iv.location, status: iv.status,
      },
    });
    savedInvIds.push(inv.id);
  }
  console.log(`✅ 재고 ${invData.length}개`);

  // ── 15. 입출고 이력 (InventoryMovement, 10개) ─────────────────────────────
  const mvData = [
    { invIdx: 0, type: 'receipt',  qty: 5000, ref: 'WO-20260201-001' },
    { invIdx: 1, type: 'receipt',  qty: 4000, ref: 'WO-20260201-002' },
    { invIdx: 0, type: 'shipment', qty: 4540, ref: 'SHP-20260206-001' },
    { invIdx: 1, type: 'shipment', qty: 2008, ref: 'SHP-20260206-002' },
    { invIdx: 2, type: 'receipt',  qty: 3000, ref: 'WO-20260203-001' },
    { invIdx: 3, type: 'receipt',  qty: 2000, ref: 'WO-20260205-001' },
    { invIdx: 4, type: 'receipt',  qty: 900,  ref: 'WO-20260208-001' },
    { invIdx: 5, type: 'receipt',  qty: 400,  ref: 'WO-20260212-001' },
    { invIdx: 6, type: 'issue',    qty: 680,  ref: 'WO-20260201-001' },
    { invIdx: 8, type: 'issue',    qty: 820,  ref: 'WO-20260201-002' },
  ];
  for (const mv of mvData) {
    const invId = savedInvIds[mv.invIdx];
    if (!invId || mv.qty <= 0) continue;
    await prisma.inventoryMovement.create({
      data: {
        inventoryId: invId, movementType: mv.type,
        qty: mv.qty, referenceNo: mv.ref, createdById: manager.id,
      },
    });
  }
  console.log(`✅ 입출고 이력 ${mvData.length}개`);

  // ── 16. 출하 (Shipment, 10개) ─────────────────────────────────────────────
  const shipData = [
    { no: 'SHP-20260206-001', custCode: 'EMART',    woNo: 'WO-20260201-001', prodCode: 'SRC-001', qty: 4500, pd: d('2026-02-06'), ad: d('2026-02-06'), status: 'delivered', lotNo: 'LOT-SRC001-260204001' },
    { no: 'SHP-20260206-002', custCode: 'EMART',    woNo: 'WO-20260201-002', prodCode: 'SAU-001', qty: 2000, pd: d('2026-02-06'), ad: d('2026-02-06'), status: 'delivered', lotNo: 'LOT-SAU001-260203001' },
    { no: 'SHP-20260208-001', custCode: 'EMART',    woNo: 'WO-20260201-001', prodCode: 'SRC-001', qty: 500,  pd: d('2026-02-08'), ad: d('2026-02-08'), status: 'delivered', lotNo: 'LOT-SRC001-260204001' },
    { no: 'SHP-20260210-001', custCode: 'LOTTE',    woNo: 'WO-20260203-001', prodCode: 'SRC-003', qty: 1500, pd: d('2026-02-10'), ad: d('2026-02-10'), status: 'delivered', lotNo: 'LOT-SRC003-260205001' },
    { no: 'SHP-20260212-001', custCode: 'EMART',    woNo: 'WO-20260205-001', prodCode: 'DRS-001', qty: 1000, pd: d('2026-02-12'), ad: d('2026-02-12'), status: 'shipped',   lotNo: 'LOT-DRS001-260208001' },
    { no: 'SHP-20260215-001', custCode: 'LOTTE',    woNo: 'WO-20260203-001', prodCode: 'SRC-003', qty: 1500, pd: d('2026-02-15'), ad: null,            status: 'packed',   lotNo: 'LOT-SRC003-260206001' },
    { no: 'SHP-20260215-002', custCode: 'EMART',    woNo: 'WO-20260205-001', prodCode: 'DRS-001', qty: 1000, pd: d('2026-02-15'), ad: null,            status: 'planned',  lotNo: 'LOT-DRS001-260209001' },
    { no: 'SHP-20260220-001', custCode: 'LOTTE',    woNo: 'WO-20260208-001', prodCode: 'SAU-002', qty: 895,  pd: d('2026-02-20'), ad: null,            status: 'planned',  lotNo: 'LOT-SAU002-260212001' },
    { no: 'SHP-20260225-001', custCode: 'COUPANG',  woNo: 'WO-20260212-001', prodCode: 'RTE-001', qty: 393,  pd: d('2026-02-25'), ad: null,            status: 'planned',  lotNo: 'LOT-RTE001-260217001' },
    { no: 'SHP-20260301-001', custCode: 'HOMEPLUS', woNo: 'WO-20260210-001', prodCode: 'SRC-002', qty: 900,  pd: d('2026-03-01'), ad: null,            status: 'planned',  lotNo: null },
  ];
  for (const sh of shipData) {
    await prisma.shipment.create({
      data: {
        shipmentNo: sh.no, customerId: cust[sh.custCode].id, workOrderId: woMap[sh.woNo].id,
        productId: prod[sh.prodCode].id, lotNo: sh.lotNo, shippedQty: sh.qty,
        plannedDate: sh.pd, actualDate: sh.ad, status: sh.status, createdById: manager.id,
      },
    });
  }
  console.log(`✅ 출하 ${shipData.length}개`);

  // ── 17. 배합비 (Recipe, 10개) + 원료 상세 ───────────────────────────────
  const recipeData = [
    {
      prodCode: 'SRC-001', version: '1.0', batchKg: 500, status: 'approved',
      ings: [
        { matCode: 'RM-001', ratio: 30, amtKg: 150 }, { matCode: 'RM-002', ratio: 8,  amtKg: 40 },
        { matCode: 'RM-003', ratio: 12, amtKg: 60 },  { matCode: 'RM-010', ratio: 25, amtKg: 125 },
        { matCode: 'RM-013', ratio: 5,  amtKg: 25 },  { matCode: 'RM-009', ratio: 10, amtKg: 50 },
      ],
    },
    {
      prodCode: 'SRC-002', version: '1.0', batchKg: 500, status: 'approved',
      ings: [
        { matCode: 'RM-012', ratio: 50, amtKg: 250 }, { matCode: 'RM-002', ratio: 10, amtKg: 50 },
        { matCode: 'RM-005', ratio: 8,  amtKg: 40 },  { matCode: 'RM-001', ratio: 5,  amtKg: 25 },
      ],
    },
    {
      prodCode: 'SRC-003', version: '2.0', batchKg: 2000, status: 'approved',
      ings: [
        { matCode: 'RM-004', ratio: 60, amtKg: 1200 }, { matCode: 'RM-002', ratio: 15, amtKg: 300 },
        { matCode: 'RM-003', ratio: 10, amtKg: 200 },
      ],
    },
    {
      prodCode: 'SRC-004', version: '1.0', batchKg: 300, status: 'approved',
      ings: [
        { matCode: 'RM-012', ratio: 40, amtKg: 120 }, { matCode: 'RM-001', ratio: 15, amtKg: 45 },
        { matCode: 'RM-005', ratio: 10, amtKg: 30 },  { matCode: 'RM-003', ratio: 5,  amtKg: 15 },
      ],
    },
    {
      prodCode: 'SAU-001', version: '1.0', batchKg: 1000, status: 'approved',
      ings: [
        { matCode: 'RM-004', ratio: 25, amtKg: 250 }, { matCode: 'RM-003', ratio: 15, amtKg: 150 },
        { matCode: 'RM-005', ratio: 8,  amtKg: 80 },  { matCode: 'RM-006', ratio: 3,  amtKg: 30 },
        { matCode: 'RM-007', ratio: 5,  amtKg: 50 },  { matCode: 'RM-014', ratio: 4,  amtKg: 40 },
      ],
    },
    {
      prodCode: 'SAU-002', version: '1.0', batchKg: 800, status: 'approved',
      ings: [
        { matCode: 'RM-004', ratio: 30, amtKg: 240 }, { matCode: 'RM-003', ratio: 20, amtKg: 160 },
        { matCode: 'RM-007', ratio: 8,  amtKg: 64 },  { matCode: 'RM-009', ratio: 5,  amtKg: 40 },
      ],
    },
    {
      prodCode: 'SAU-003', version: '1.0', batchKg: 600, status: 'approved',
      ings: [
        { matCode: 'RM-002', ratio: 10, amtKg: 60 }, { matCode: 'RM-003', ratio: 15, amtKg: 90 },
        { matCode: 'RM-008', ratio: 5,  amtKg: 30 }, { matCode: 'RM-009', ratio: 8,  amtKg: 48 },
      ],
    },
    {
      prodCode: 'DRS-001', version: '1.0', batchKg: 300, status: 'approved',
      ings: [
        { matCode: 'RM-007', ratio: 20, amtKg: 60 }, { matCode: 'RM-011', ratio: 15, amtKg: 45 },
        { matCode: 'RM-008', ratio: 30, amtKg: 90 }, { matCode: 'RM-003', ratio: 10, amtKg: 30 },
      ],
    },
    {
      prodCode: 'RTE-001', version: '1.0', batchKg: 200, status: 'approved',
      ings: [
        { matCode: 'RM-012', ratio: 15, amtKg: 30 }, { matCode: 'RM-005', ratio: 8,  amtKg: 16 },
        { matCode: 'RM-001', ratio: 5,  amtKg: 10 }, { matCode: 'RM-002', ratio: 3,  amtKg: 6 },
      ],
    },
    {
      prodCode: 'RTE-002', version: '1.0', batchKg: 200, status: 'draft',
      ings: [
        { matCode: 'RM-012', ratio: 20, amtKg: 40 }, { matCode: 'RM-005', ratio: 6,  amtKg: 12 },
        { matCode: 'RM-002', ratio: 3,  amtKg: 6 },
      ],
    },
  ];
  for (const rd of recipeData) {
    const recipe = await prisma.recipe.create({
      data: {
        productId: prod[rd.prodCode].id, version: rd.version,
        batchSizeKg: rd.batchKg, status: rd.status,
        approvedById: rd.status === 'approved' ? manager.id : null,
        approvedAt:   rd.status === 'approved' ? d('2026-02-01 10:00') : null,
        createdById: manager.id,
      },
    });
    for (let si = 0; si < rd.ings.length; si++) {
      const ing = rd.ings[si];
      await prisma.recipeIngredient.create({
        data: { recipeId: recipe.id, materialId: mat[ing.matCode].id, ratio: ing.ratio, amountKg: ing.amtKg, sortOrder: si + 1 },
      });
    }
  }
  console.log(`✅ 배합비(Recipe) ${recipeData.length}개 + 원료상세`);

  // ── 18. HACCP 계획 (10개) ─────────────────────────────────────────────────
  const haccpData = [
    { ccpNo: 'CCP-1',  hazType: 'biological', procCode: 'P-SAU001-030', hazDesc: '살균 온도 미달 시 병원성 미생물(살모넬라, 대장균) 잔존',    limit: '85℃ 이상 / 30분 이상',         freq: '매 배치 살균 시작·종료 온도 기록', ca: '온도 미달 시 재살균 후 미생물 검사', vm: '온도기록지 일 1회 확인 / 월 1회 미생물 검사' },
    { ccpNo: 'CCP-2',  hazType: 'physical',   procCode: 'P-SAU001-060', hazDesc: '금속 이물 혼입 (장비 파손, 원료 혼입)',                      limit: 'Fe 1.5mm / SUS 2.0mm 이하',    freq: '전 제품 금속검출기 통과 (연속)',   ca: '검출 시 해당 LOT 격리 후 전수 재검사', vm: '1시간마다 테스트피스 통과 확인' },
    { ccpNo: 'CCP-3',  hazType: 'biological', procCode: 'P-RTE001-040', hazDesc: '레토르트 살균 부족 시 내열성 아포 잔존 (보툴리눔균)',          limit: '121℃ / 40분 이상 (F0 ≥ 4.0)', freq: '매 배치 온도·시간·압력 자동 기록', ca: '조건 미달 시 재살균 또는 폐기',      vm: 'F0 값 자동계산 / 월 1회 무균시험' },
    { ccpNo: 'CCP-4',  hazType: 'chemical',   procCode: 'P-SRC001-020', hazDesc: '알레르기 유발물질 교차 오염 (대두, 밀, 우유)',                 limit: '교차오염 기준 10ppm 이하',        freq: '품목 변경 시 CIP 세척 완료 확인', ca: '세척 부적합 시 재세척 후 스왑 테스트', vm: '스왑 테스트 기록 / 분기 1회 정밀 분석' },
    { ccpNo: 'CCP-5',  hazType: 'biological', procCode: 'P-SRC003-030', hazDesc: '간장 UHT 살균 불충분으로 인한 미생물 오염',                   limit: '135℃ / 2초 이상 (UHT)',         freq: '연속 온도 모니터링 (자동기록)',    ca: '온도 이탈 시 자동 라인 정지 및 재살균',vm: '월 1회 무균시험 / 일 1회 기록 확인' },
    { ccpNo: 'CCP-6',  hazType: 'physical',   procCode: 'P-SRC003-060', hazDesc: 'X-RAY 이물 검출 (유리, 골판지, 결석 등)',                     limit: '최소 검출 감도 이상 이물 전량 제거', freq: '전 제품 X-RAY 통과',             ca: '검출 시 해당 LOT 격리 및 전수 재검사', vm: '시간당 테스트피스 확인' },
    { ccpNo: 'CCP-7',  hazType: 'biological', procCode: 'P-SAU001-030', hazDesc: '냉각 공정 불충분으로 인한 미생물 재증식',                      limit: '냉각 후 10℃ 이하 30분 내 달성', freq: '냉각 종료 후 온도 측정 기록',     ca: '기준 미달 시 재냉각 또는 폐기',       vm: '일 1회 냉각 온도 기록 확인' },
    { ccpNo: 'CCP-8',  hazType: 'chemical',   procCode: 'P-SRC001-020', hazDesc: '세척제(CIP) 잔류로 인한 화학적 오염',                         limit: '잔류 세척제 10ppm 이하',         freq: '배치 시작 전 린스 수질 확인',     ca: '기준 초과 시 재린스 후 재검사',        vm: '매 배치 린스 pH 및 전기전도도 확인' },
    { ccpNo: 'CCP-9',  hazType: 'biological', procCode: 'P-SAU001-050', hazDesc: '충전 공정 밀봉 불량으로 인한 이차 오염',                       limit: '진공도 -0.08MPa 이상',           freq: '충전 후 밀봉 검사 (5분마다)',     ca: '밀봉 불량 시 해당 LOT 전수 검사',     vm: '일 2회 밀봉 강도 테스트' },
    { ccpNo: 'CCP-10', hazType: 'physical',   procCode: 'P-RTE001-060', hazDesc: '파우치 레토르트 이물 (잔류 골판지, 플라스틱)',                  limit: '최소 검출 감도 이상 이물 전량 제거', freq: '전 제품 금속검출 통과',          ca: '검출 시 해당 LOT 격리',               vm: '1시간마다 테스트피스 확인' },
  ];
  const haccpMap = {};
  for (const hp of haccpData) {
    const created = await prisma.haccpPlan.create({
      data: {
        ccpNo: hp.ccpNo, hazardType: hp.hazType, processCode: hp.procCode,
        hazardDesc: hp.hazDesc, criticalLimit: hp.limit, monitoringFreq: hp.freq,
        correctiveAction: hp.ca, verifyMethod: hp.vm,
        status: 'active', effectiveDate: d('2026-01-01'), createdById: manager.id,
      },
    });
    haccpMap[hp.ccpNo] = created;
  }
  console.log(`✅ HACCP 계획 ${haccpData.length}개`);

  // ── 19. CCP 모니터링 (10개) ───────────────────────────────────────────────
  const ccpMonData = [
    { ccpNo: 'CCP-1', val: '87.2℃ / 32min',             result: 'pass', at: d('2026-02-03 10:30'), lot: 'LOT-SAU001-260203001', note: null },
    { ccpNo: 'CCP-1', val: '83.5℃ / 28min',             result: 'fail', at: d('2026-02-05 10:40'), lot: 'LOT-SAU001-260205001', note: '온도 미달 — 재살균 후 합격' },
    { ccpNo: 'CCP-1', val: '88.1℃ / 35min',             result: 'pass', at: d('2026-02-10 10:20'), lot: 'LOT-SAU001-260210001', note: null },
    { ccpNo: 'CCP-2', val: 'Fe 0.8mm 검출 없음',          result: 'pass', at: d('2026-02-03 14:00'), lot: 'LOT-SRC001-260203001', note: null },
    { ccpNo: 'CCP-2', val: 'SUS 1.2mm 검출',             result: 'fail', at: d('2026-02-14 14:30'), lot: 'LOT-SAU001-260214001', note: 'LOT 격리 후 전수 재검사 — 이물 제거 확인' },
    { ccpNo: 'CCP-3', val: '121.5℃ / 42min / F0=4.8',   result: 'pass', at: d('2026-02-17 11:00'), lot: 'LOT-RTE001-260217001', note: null },
    { ccpNo: 'CCP-4', val: '스왑 테스트 < 5ppm',          result: 'pass', at: d('2026-02-03 07:00'), lot: null,                  note: null },
    { ccpNo: 'CCP-5', val: '136.2℃ / 2.1초',            result: 'pass', at: d('2026-02-06 09:30'), lot: 'LOT-SRC003-260206001', note: null },
    { ccpNo: 'CCP-6', val: 'X-RAY 이상 없음',             result: 'pass', at: d('2026-02-06 14:00'), lot: 'LOT-SRC003-260206001', note: null },
    { ccpNo: 'CCP-9', val: '진공도 -0.085MPa',            result: 'pass', at: d('2026-02-03 15:00'), lot: 'LOT-SAU001-260203001', note: null },
  ];
  for (const cm of ccpMonData) {
    const plan = haccpMap[cm.ccpNo];
    if (!plan) continue;
    await prisma.ccpMonitoring.create({
      data: {
        haccpPlanId: plan.id, measuredValue: cm.val, result: cm.result,
        monitoredAt: cm.at, lotNo: cm.lot, deviationNote: cm.note, operatorId: operator1.id,
      },
    });
  }
  console.log(`✅ CCP 모니터링 ${ccpMonData.length}개`);

  // ── 20. 위생점검 (10개) ───────────────────────────────────────────────────
  const hygieneData = [
    { date: d('2026-02-03'), shift: '1st', area: 'production',  result: 'pass',             items: { '바닥청결': 'pass', '작업대청결': 'pass', '배수구위생': 'pass', '벽면상태': 'pass' }, failItems: null,             ca: null },
    { date: d('2026-02-03'), shift: '1st', area: 'equipment',   result: 'pass',             items: { '배합기세척': 'pass', '살균기점검': 'pass', '충전기위생': 'pass' }, failItems: null,             ca: null },
    { date: d('2026-02-03'), shift: '1st', area: 'personnel',   result: 'pass',             items: { '위생복착용': 'pass', '손세척확인': 'pass', '건강상태': 'pass' }, failItems: null,             ca: null },
    { date: d('2026-02-10'), shift: '1st', area: 'production',  result: 'conditional_pass', items: { '바닥청결': 'pass', '작업대청결': 'pass', '배수구위생': 'fail', '벽면상태': 'pass' }, failItems: '배수구위생',  ca: '배수구 트랩 세척 및 소독 완료' },
    { date: d('2026-02-10'), shift: '1st', area: 'storage',     result: 'pass',             items: { '냉장온도': 'pass', '냉동온도': 'pass', '정리정돈': 'pass', '유통기한관리': 'pass' }, failItems: null,         ca: null },
    { date: d('2026-02-14'), shift: '2nd', area: 'production',  result: 'fail',             items: { '바닥청결': 'fail', '작업대청결': 'fail', '배수구위생': 'pass', '벽면상태': 'pass' }, failItems: '바닥청결, 작업대청결', ca: '2교대 교대 시 청소 강화 — 당일 재점검 합격' },
    { date: d('2026-02-14'), shift: '1st', area: 'restroom',    result: 'pass',             items: { '변기위생': 'pass', '세면대': 'pass', '손소독제비치': 'pass' }, failItems: null,             ca: null },
    { date: d('2026-02-17'), shift: '1st', area: 'production',  result: 'pass',             items: { '바닥청결': 'pass', '작업대청결': 'pass', '배수구위생': 'pass', '벽면상태': 'pass' }, failItems: null,             ca: null },
    { date: d('2026-02-17'), shift: '1st', area: 'equipment',   result: 'pass',             items: { '배합기세척': 'pass', '살균기점검': 'pass', '레토르트위생': 'pass' }, failItems: null,             ca: null },
    { date: d('2026-02-20'), shift: '1st', area: 'production',  result: 'pass',             items: { '바닥청결': 'pass', '작업대청결': 'pass', '배수구위생': 'pass', '벽면상태': 'pass' }, failItems: null,             ca: null },
  ];
  for (const hg of hygieneData) {
    await prisma.hygieneCheck.create({
      data: {
        checkDate: hg.date, shift: hg.shift, area: hg.area,
        checkedById: qc1.id, items: JSON.stringify(hg.items),
        result: hg.result, failItems: hg.failItems, correctiveAction: hg.ca,
      },
    });
  }
  console.log(`✅ 위생점검 ${hygieneData.length}개`);

  // ── 21. 이물검출 (10개) ───────────────────────────────────────────────────
  const foreignData = [
    { no: 'FB-20260214-001', at: d('2026-02-14 14:30'), lot: 'LOT-SAU001-260214001', prodCode: 'SAU-001', point: '금속검출기 #1 (MTL-001)', type: 'metal',   size: '1.2mm', disp: 'rework', cause: '배합기 교반 날개 마모 조각',    ca: '교반 날개 교체 후 전수 재검사', affQty: 120, status: 'closed' },
    { no: 'FB-20260218-001', at: d('2026-02-18 11:00'), lot: 'LOT-SRC003-260218001', prodCode: 'SRC-003', point: 'X-RAY 이물검출기 (XRY-001)', type: 'glass',   size: '0.8mm', disp: 'scrap',  cause: '유리병 파손 조각 혼입',          ca: '해당 LOT 전량 폐기 / 유리병 입고검사 강화', affQty: 50,  status: 'closed' },
    { no: 'FB-20260220-001', at: d('2026-02-20 09:15'), lot: 'LOT-RTE001-260220001', prodCode: 'RTE-001', point: '육안검사 (포장 전)',           type: 'plastic', size: '3mm',   disp: 'rework', cause: '포장재 절단 부스러기',           ca: '포장기 절단 칼날 점검 / 방지 가이드 설치', affQty: 30,  status: 'open' },
    { no: 'FB-20260205-001', at: d('2026-02-05 15:00'), lot: 'LOT-SRC001-260205001', prodCode: 'SRC-001', point: '금속검출기 #2 (MTL-002)',     type: 'metal',   size: '0.9mm', disp: 'rework', cause: '계량도구 파편',                  ca: '계량도구 육안점검 강화', affQty: 80,  status: 'closed' },
    { no: 'FB-20260208-001', at: d('2026-02-08 11:30'), lot: 'LOT-DRS001-260208001', prodCode: 'DRS-001', point: '금속검출기 #1 (MTL-001)',     type: 'metal',   size: '1.5mm', disp: 'scrap',  cause: '참깨 원료 중 혼입 가능성',       ca: '원료 공급사 클레임 및 전수 금속검출', affQty: 45,  status: 'closed' },
    { no: 'FB-20260210-001', at: d('2026-02-10 14:45'), lot: null,                    prodCode: null,       point: '육안검사 (라벨링 공정)',       type: 'rubber',  size: '2mm',   disp: 'rework', cause: '고무장갑 절단 조각',             ca: '고무장갑 착용 현황 점검 / 색상 고무장갑 도입', affQty: 20,  status: 'closed' },
    { no: 'FB-20260212-001', at: d('2026-02-12 10:00'), lot: 'LOT-SAU002-260212001', prodCode: 'SAU-002', point: 'X-RAY 이물검출기 (XRY-001)', type: 'metal',   size: '1.0mm', disp: 'rework', cause: '데리야끼 소스 원료 내 혼입',     ca: 'X-RAY 감도 조정 후 전수 재검사', affQty: 60,  status: 'in_review' },
    { no: 'FB-20260215-001', at: d('2026-02-15 09:00'), lot: 'LOT-SRC003-260215001', prodCode: 'SRC-003', point: '금속검출기 #1 (MTL-001)',     type: 'metal',   size: '2.1mm', disp: 'scrap',  cause: '펌프 임펠러 마모',               ca: '펌프 분해점검 및 임펠러 교체', affQty: 200, status: 'closed' },
    { no: 'FB-20260217-001', at: d('2026-02-17 13:30'), lot: 'LOT-RTE001-260217001', prodCode: 'RTE-001', point: '육안검사 (레토르트 후)',       type: 'plastic', size: '1.5mm', disp: 'rework', cause: '파우치 실링 부산물',             ca: '파우치 실링 조건 재설정', affQty: 15,  status: 'open' },
    { no: 'FB-20260221-001', at: d('2026-02-21 08:30'), lot: 'LOT-SRC001-260221001', prodCode: 'SRC-001', point: 'X-RAY 이물검출기 (XRY-001)', type: 'glass',   size: '0.5mm', disp: 'scrap',  cause: '혼합탱크 시창 유리 파손',        ca: '시창 교체 및 전수 X-RAY 검사', affQty: 300, status: 'in_review' },
  ];
  for (const fb of foreignData) {
    await prisma.foreignBodyReport.create({
      data: {
        reportNo: fb.no, detectedAt: fb.at, lotNo: fb.lot,
        productId: fb.prodCode ? prod[fb.prodCode]?.id ?? null : null,
        detectionPoint: fb.point, foreignType: fb.type, size: fb.size,
        disposition: fb.disp, rootCause: fb.cause, correctiveAction: fb.ca,
        affectedQty: fb.affQty, reportedById: qc1.id, status: fb.status,
      },
    });
  }
  console.log(`✅ 이물검출 ${foreignData.length}개`);

  // ── Sequence 초기화 ──────────────────────────────────────────────────────
  const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  for (const prefix of ['WO', 'SO', 'SHP', 'NCR']) {
    await prisma.sequence.upsert({
      where: { prefix },
      update: { currentVal: 10, lastDate: today },
      create: { prefix, currentVal: 10, lastDate: today },
    });
  }
  console.log(`✅ Sequence 초기화 완료`);

  console.log('\n🎉 니즈푸드 전 메뉴 데모 데이터 입력 완료!');
  console.log('');
  console.log('  📊 입력 현황 (카테고리별 10개)');
  console.log('  ─────────────────────────────────────────');
  console.log('  공통코드 10 / 인터페이스장치 10 / 알레르기코드 10');
  console.log('  수주 10 / 작업지시 10 / 생산로그 10 / 불량로그 10');
  console.log('  검사기록 10 / NCR 10 / SPC측정 10');
  console.log('  재고 10 / 입출고이력 10 / 출하 10');
  console.log('  유지보수 10 / 설비가동로그 10 / LOT추적 10');
  console.log('  배합비 10 / HACCP계획 10 / CCP모니터링 10');
  console.log('  위생점검 10 / 이물검출 10');
}

main().catch(console.error).finally(() => prisma.$disconnect());
