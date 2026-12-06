import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { prisma } from "../src/lib/prisma";
import {
  hashPassword,
  verifyPassword,
  signSessionToken,
  verifySessionToken,
  isAdminEmail,
} from "../src/lib/auth";

async function runVerification() {
  console.log("=== THE GHOST PERFUMES — V-MODEL VERIFICATION SUITE ===\n");

  // 1. Unit Tests: Security, Auth & Admin Email Lock
  console.log("[1/5] Unit Verification: Password Hashing, JWT & Email Lock...");
  const hash = hashPassword("SecretGhost123");
  assert.equal(verifyPassword("SecretGhost123", hash), true);
  assert.equal(verifyPassword("WrongPass", hash), false);

  const token = signSessionToken("user_123", "test@example.com");
  const decoded = verifySessionToken(token);
  assert.ok(decoded && decoded.userId === "user_123" && decoded.email === "test@example.com");
  assert.equal(verifySessionToken(token + "tamper"), null);

  assert.equal(isAdminEmail("uditrmistry@gmail.com"), true);
  assert.equal(isAdminEmail("THEGHOSTPERFUMES@GMAIL.COM"), true);
  assert.equal(isAdminEmail("owner@theghostperfumes.com"), false);
  assert.equal(isAdminEmail("intruder@gmail.com"), false);

  const admin1 = await prisma.user.findUnique({ where: { email: "uditrmistry@gmail.com" } });
  const admin2 = await prisma.user.findUnique({ where: { email: "theghostperfumes@gmail.com" } });
  assert.ok(admin1 && verifyPassword("ghost@123", admin1.passwordHash));
  assert.ok(admin2 && verifyPassword("ghost@123", admin2.passwordHash));
  console.log("  ✔ Passed Auth & Strict 2-Email Admin Lock");

  // 2. CMS 5-Page Verification
  console.log("[2/5] Integration Verification: 5 CMS User Pages & Live Sync...");
  const pages = await prisma.pageContent.findMany();
  const keys = pages.map((p) => p.pageKey).sort();
  assert.deepEqual(keys, ["atelier", "collection", "drydown", "home", "maison"]);

  const maisonBefore = pages.find((p) => p.pageKey === "maison")!;
  await prisma.pageContent.update({
    where: { pageKey: "maison" },
    data: { slogan: "VMODEL_TEST_SLOGAN" },
  });
  const maisonAfter = await prisma.pageContent.findUnique({ where: { pageKey: "maison" } });
  assert.equal(maisonAfter?.slogan, "VMODEL_TEST_SLOGAN");
  // Restore original slogan
  await prisma.pageContent.update({
    where: { pageKey: "maison" },
    data: { slogan: maisonBefore.slogan },
  });
  console.log("  ✔ Passed 5-Page CMS Round-Trip Sync");

  // 3. Perfume Catalog CRUD + Delete Verification
  console.log("[3/5] Integration Verification: Perfume Catalog Create & Delete...");
  const created = await prisma.perfume.create({
    data: {
      slug: "vmodel-temp-test-perfume",
      name: "VModel Temp Test Perfume",
      subtitle: "Verification Note",
      description: "Temporary verification test fragrance.",
      priceInr: 4500,
    },
  });
  const foundCreated = await prisma.perfume.findUnique({ where: { id: created.id } });
  assert.ok(foundCreated);
  await prisma.perfume.delete({ where: { id: created.id } });
  const afterDelete = await prisma.perfume.findUnique({ where: { id: created.id } });
  assert.equal(afterDelete, null);
  console.log("  ✔ Passed Perfume Add & Delete");

  // 4. Cross-Device Email Sync -> Cart -> Order -> Live Tracking
  console.log("[4/5] System Verification: Email Sync, Cart, WhatsApp Order & Live Tracking...");
  const testEmail = `vmodel_${Date.now()}@example.com`;
  const user = await prisma.user.create({
    data: {
      email: testEmail,
      name: "VModel Test Customer",
      phone: "9999988888",
      address: "101 Luxury Lane, Mumbai",
      passwordHash: hashPassword("TestPass123"),
    },
  });

  const samplePerfume = await prisma.perfume.create({
    data: {
      slug: `vmodel-order-test-${Date.now()}`,
      name: "VModel Order Test Perfume",
      subtitle: "Verification Note",
      description: "Temporary verification test fragrance.",
      priceInr: 4500,
    },
  });

  await prisma.cartItem.create({
    data: {
      userId: user.id,
      perfumeId: samplePerfume.id,
      sizeMl: 100,
      quantity: 2,
      unitPriceInr: samplePerfume.priceInr,
    },
  });

  // Simulate cross-device login lookup by email
  const reloadedUser = await prisma.user.findUnique({
    where: { email: testEmail },
    include: { cartItems: true },
  });
  assert.equal(reloadedUser?.cartItems.length, 1);
  assert.equal(reloadedUser?.cartItems[0].quantity, 2);

  // Create order & verify Admin Live Tracking update
  const order = await prisma.order.create({
    data: {
      orderNumber: `TGP-TEST-${Date.now()}`,
      userId: user.id,
      customerEmail: user.email,
      customerName: user.name,
      customerPhone: user.phone,
      shippingAddress: user.address,
      whatsappTarget: "7874848643",
      subtotalInr: samplePerfume.priceInr * 2,
      totalInr: samplePerfume.priceInr * 2,
      noReturnAccepted: true,
      itemsJson: JSON.stringify([{ name: samplePerfume.name, quantity: 2 }]),
      timelineJson: JSON.stringify([{ stage: "Order Placed (WhatsApp)", timestamp: new Date().toISOString(), note: "Created" }]),
    },
  });

  await prisma.order.update({
    where: { id: order.id },
    data: {
      paymentStatus: "Paid (Verified)",
      trackingStage: "Dispatched",
      estimatedDelivery: "Dec 8, 2026 • 4:00 PM",
      trackingNote: "Dispatched via insured courier.",
    },
  });

  const tracked = await prisma.order.findUnique({ where: { id: order.id } });
  assert.equal(tracked?.paymentStatus, "Paid (Verified)");
  assert.equal(tracked?.trackingStage, "Dispatched");
  assert.equal(tracked?.estimatedDelivery, "Dec 8, 2026 • 4:00 PM");

  // Cleanup test user & temporary perfume (cascades cart & test order)
  await prisma.user.delete({ where: { id: user.id } });
  await prisma.perfume.delete({ where: { id: samplePerfume.id } });
  console.log("  ✔ Passed Cross-Device Email Sync & Live Order Tracking");

  // 5. Drydown 3-File Deliverable Audit
  console.log("[5/5] Acceptance Verification: Drydown Standalone 3-File Spec...");
  const ddDir = path.join(process.cwd(), "public", "drydown");
  const css = fs.readFileSync(path.join(ddDir, "drydown.css"), "utf8");
  const html = fs.readFileSync(path.join(ddDir, "drydown-section.html"), "utf8");
  const js = fs.readFileSync(path.join(ddDir, "drydown.js"), "utf8");

  assert.ok(css.includes(".dd"), "drydown.css must scope under .dd");
  assert.ok(html.includes('id="drydown"'), "drydown-section.html must include #drydown");
  assert.ok(html.includes("Bricolage+Grotesque"), "Must include Bricolage Grotesque font link");
  assert.ok(!js.includes("Rasasi Hawas for Him"), "Sample perfumes must be removed from drydown.js");
  assert.ok(!js.includes("Armaf Club de Nuit Intense Man"), "Sample perfumes must be removed from drydown.js");
  assert.ok(!js.includes("Tom Ford Tuscan Leather"), "Sample perfumes must be removed from drydown.js");
  assert.ok(js.includes("DRYDOWN_PERFUMES") && js.includes("renderEmptyState"));

  console.log(
    `  ✔ Passed Drydown Audit (CSS: ${(Buffer.byteLength(css) / 1024).toFixed(1)}KB, HTML: ${(Buffer.byteLength(html) / 1024).toFixed(1)}KB, JS: ${(Buffer.byteLength(js) / 1024).toFixed(1)}KB)`
  );

  console.log("\nALL V-MODEL VERIFICATION CHECKS PASSED SUCCESSFULLY!");
}

runVerification()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (err) => {
    console.error("Verification failed:", err);
    await prisma.$disconnect();
    process.exit(1);
  });
