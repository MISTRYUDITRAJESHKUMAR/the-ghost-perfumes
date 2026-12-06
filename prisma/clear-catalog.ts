import { prisma } from "../src/lib/prisma";

async function clearCatalog() {
  const deleted = await prisma.perfume.deleteMany({});
  await prisma.pageContent.updateMany({
    data: { featuredSlugsJson: "[]" },
  });
  console.log(`Cleared ${deleted.count} perfumes from the catalog.`);
}

clearCatalog()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (err) => {
    console.error("Failed to clear catalog:", err);
    await prisma.$disconnect();
    process.exit(1);
  });
