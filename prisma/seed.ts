import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import data from "./seed-data.json";
import "dotenv/config";

const prisma = new PrismaClient();

const COLORS: Record<string, { name: string; hex: string }> = {
  emerald: { name: "Emerald", hex: "#1F5C50" },
  cream: { name: "Cream", hex: "#EFE4CE" },
  plum: { name: "Plum", hex: "#5C3B52" },
  mustard: { name: "Mustard", hex: "#C9A227" },
  camel: { name: "Camel", hex: "#B08D6A" },
  blush: { name: "Blush", hex: "#D8A7A0" },
  ivory: { name: "Ivory", hex: "#F3EDE2" },
  midnight: { name: "Midnight", hex: "#25334A" },
  sand: { name: "Sand", hex: "#D8C3A1" },
  mauve: { name: "Mauve", hex: "#9C7A8C" },
  charcoal: { name: "Charcoal", hex: "#3B3B3B" },
  black: { name: "Black", hex: "#1A1A1A" },
  checked: { name: "Checked", hex: "#9AA3A8" },
  light: { name: "Light Wash", hex: "#A8BCCB" },
};

function colorFor(slug: string) {
  const key = Object.keys(COLORS).find((k) => slug.includes(k));
  return key ? COLORS[key] : { name: "Signature", hex: "#A9634A" };
}

async function main() {
  console.log("Seeding MEHRAYA...");

  // ---- Store settings -----------------------------------------------------
  await prisma.storeSettings.upsert({
    where: { id: "store" },
    update: {},
    create: {
      id: "store",
      standardShippingFee: 5.99,
      freeShippingThreshold: 50,
      deliveryMinDays: 3,
      deliveryMaxDays: 5,
      returnsWindowDays: 7,
      returnsPolicy:
        "Returns accepted within 7 days of delivery for unworn, unwashed items with original tags attached.",
      codEnabled: true,
      cardEnabled: false,
      bankTransferEnabled: true,
      walletEnabled: true,
      bankTransferInstructions:
        "Transfer the order total to our official account and enter your transaction reference at checkout. Your order is confirmed once the payment is verified.",
      currencyCode: "USD",
      pkrRate: 278,
    },
  });

  // ---- Categories (two passes so parents exist) ---------------------------
  for (const c of data.categories) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, description: c.description, image: c.image, isActive: true },
      create: {
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description,
        image: c.image,
        isActive: true,
        sortOrder: c.parentSlug ? 1 : 0,
      },
    });
  }
  for (const c of data.categories) {
    if (!c.parentSlug) continue;
    await prisma.category.update({
      where: { slug: c.slug },
      data: { parent: { connect: { slug: c.parentSlug } } },
    });
  }

  // ---- Size chart ---------------------------------------------------------
  const chart = await prisma.sizeChart.upsert({
    where: { id: "chart_core" },
    update: {},
    create: {
      id: "chart_core",
      name: "Core Size Guide",
      unit: "in",
      notes: "Measurements are of the garment, laid flat. Allow 0.5 in tolerance.",
    },
  });
  const rows = [
    { size: "XS", chest: 34, waist: 28, hip: 36, shoulder: 14, length: 44, sleeve: 21 },
    { size: "S", chest: 36, waist: 30, hip: 38, shoulder: 14.5, length: 45, sleeve: 21.5 },
    { size: "M", chest: 38, waist: 32, hip: 40, shoulder: 15, length: 46, sleeve: 22 },
    { size: "L", chest: 41, waist: 35, hip: 43, shoulder: 15.5, length: 47, sleeve: 22.5 },
    { size: "XL", chest: 44, waist: 38, hip: 46, shoulder: 16, length: 48, sleeve: 23 },
  ];
  for (let i = 0; i < rows.length; i++) {
    await prisma.sizeChartRow.upsert({
      where: { chartId_size: { chartId: chart.id, size: rows[i].size } },
      update: rows[i],
      create: { chartId: chart.id, sortOrder: i, ...rows[i] },
    });
  }

  // ---- Products & variants -----------------------------------------------
  const sizes = ["XS", "S", "M", "L", "XL"];
  for (const p of data.products) {
    const color = colorFor(p.slug);
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        description: p.description,
        shortDescription: p.shortDescription,
        price: p.price,
        compareAtPrice: p.compareAtPrice,
        image: p.image,
        stock: p.stock,
        featured: p.featured,
        newArrival: p.newArrival,
        fabric: p.fabric,
        material: p.material,
        fit: p.fit,
        careInstructions: p.careInstructions,
        isActive: true,
        sizeChart: { connect: { id: chart.id } },
      },
      create: {
        id: p.id,
        name: p.name,
        slug: p.slug,
        description: p.description,
        shortDescription: p.shortDescription,
        price: p.price,
        compareAtPrice: p.compareAtPrice,
        image: p.image,
        stock: p.stock,
        featured: p.featured,
        newArrival: p.newArrival,
        fabric: p.fabric,
        material: p.material,
        fit: p.fit,
        careInstructions: p.careInstructions,
        isActive: true,
        sizeChart: { connect: { id: chart.id } },
        category: p.categorySlug ? { connect: { slug: p.categorySlug } } : undefined,
      },
    });

    const existing = await prisma.productVariant.count({ where: { productId: product.id } });
    if (existing === 0) {
      const base = Math.floor(p.stock / sizes.length);
      let remainder = p.stock - base * sizes.length;
      for (let i = 0; i < sizes.length; i++) {
        await prisma.productVariant.create({
          data: {
            productId: product.id,
            size: sizes[i],
            color: color.name,
            colorHex: color.hex,
            sku: `MH-${p.slug.toUpperCase()}-${sizes[i]}`,
            stock: base + (i < remainder ? 1 : 0),
            sortOrder: i,
          },
        });
      }
      await prisma.productImage.create({
        data: { productId: product.id, image: p.image ?? "", altText: p.name, sortOrder: 0 },
      });
    }
  }

  // ---- Demo accounts ------------------------------------------------------
  const hash = await bcrypt.hash("Password123!", 10);
  const accounts = [
    { email: "admin@mehraya.pk", username: "admin", firstName: "Mehraya", lastName: "Team", isAdmin: true },
    { email: "ayesha@example.com", username: "ayesha", firstName: "Ayesha", lastName: "Rahman", isAdmin: false },
    { email: "hassan@example.com", username: "hassan", firstName: "Hassan", lastName: "Ali", isAdmin: false },
  ];
  const users = [];
  for (const a of accounts) {
    const u = await prisma.user.upsert({
      where: { email: a.email },
      update: { passwordHash: hash, isAdmin: a.isAdmin, isActive: true },
      create: { ...a, passwordHash: hash, phone: "+92 300 1234567", city: "Lahore", country: "Pakistan" },
    });
    users.push(u);
  }

  await prisma.address.upsert({
    where: { id: "addr_demo" },
    update: {},
    create: {
      id: "addr_demo",
      userId: users[1].id,
      label: "Home",
      fullName: "Ayesha Rahman",
      phone: "+92 300 1234567",
      line1: "42, Gulberg III",
      city: "Lahore",
      state: "Punjab",
      postalCode: "54660",
      country: "Pakistan",
      isDefault: true,
    },
  });

  // ---- Reviews ------------------------------------------------------------
  const reviewProducts = data.products.filter((p) => p.featured).slice(0, 4);
  const reviewTexts = [
    { rating: 5, title: "Absolutely beautiful", comment: "The fabric and finishing are even better than the photos. Stitched perfectly and arrived in lovely packaging." },
    { rating: 5, title: "Exactly what I wanted", comment: "The fit is true to size and the colour is rich. I have had so many compliments already." },
    { rating: 4, title: "Lovely quality", comment: "Great quality for the price. Delivery took a couple of extra days but the piece is worth the wait." },
  ];
  let ri = 0;
  for (const p of reviewProducts) {
    const product = await prisma.product.findUnique({ where: { slug: p.slug } });
    if (!product) continue;
    await prisma.review.upsert({
      where: { productId_userId: { productId: product.id, userId: users[ri % 2 + 1].id } },
      update: {},
      create: {
        productId: product.id,
        userId: users[ri % 2 + 1].id,
        rating: reviewTexts[ri % 3].rating,
        title: reviewTexts[ri % 3].title,
        comment: reviewTexts[ri % 3].comment,
        verifiedPurchase: true,
        isApproved: true,
      },
    });
    await prisma.product.update({
      where: { id: product.id },
      data: { ratingAverage: reviewTexts[ri % 3].rating, ratingCount: 1 },
    });
    ri++;
  }

  // ---- Coupons ------------------------------------------------------------
  const coupons = [
    { code: "WELCOME10", description: "10% off your first order", discountType: "percent", value: 10, minOrderAmount: 0, maxDiscountAmount: 25, usageLimit: 1000, isActive: true },
    { code: "EID15", description: "15% off orders over $100", discountType: "percent", value: 15, minOrderAmount: 100, maxDiscountAmount: 40, usageLimit: 500, isActive: true },
    { code: "MEHRAYA25", description: "$25 off orders over $200", discountType: "fixed", value: 25, minOrderAmount: 200, maxDiscountAmount: null, usageLimit: 200, isActive: true },
  ];
  for (const c of coupons) {
    await prisma.coupon.upsert({ where: { code: c.code }, update: c, create: c });
  }

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
