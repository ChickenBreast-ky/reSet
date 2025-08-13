import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // 레벨 데이터 시드
  const levels = [
    { levelNumber: 1, minPoints: 0, maxPoints: 9, title: "새싹" },
    { levelNumber: 2, minPoints: 10, maxPoints: 19, title: "도전자" },
    { levelNumber: 3, minPoints: 20, maxPoints: 29, title: "성장중" },
    { levelNumber: 4, minPoints: 30, maxPoints: 39, title: "꾸준함" },
    { levelNumber: 5, minPoints: 40, maxPoints: 49, title: "변화중" },
    { levelNumber: 6, minPoints: 50, maxPoints: 69, title: "습관화" },
    { levelNumber: 7, minPoints: 70, maxPoints: 99, title: "마스터" },
    { levelNumber: 8, minPoints: 100, maxPoints: 149, title: "그랜드마스터" },
    { levelNumber: 9, minPoints: 150, maxPoints: 199, title: "챔피언" },
    { levelNumber: 10, minPoints: 200, maxPoints: 9999, title: "레전드" },
  ];

  for (const level of levels) {
    await prisma.level.upsert({
      where: { levelNumber: level.levelNumber },
      update: {},
      create: level,
    });
  }

  console.log("Seed data created successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });