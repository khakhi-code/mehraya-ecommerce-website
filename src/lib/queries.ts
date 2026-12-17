import { prisma } from "./db";
import type { Prisma } from "@prisma/client";

export type ProductCardData = {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  price: number;
  compareAtPrice: number | null;
  image: string | null;
  category: { name: string; slug: string } | null;
  featured: boolean;
  newArrival: boolean;
  ratingAverage: number;
  ratingCount: number;
  sizes: string[];
  variantIds: Record<string, string>;
  colors: { name: string; hex: string }[];
  stock: number;
};

const cardSelect = {
  id: true,
  name: true,
  slug: true,
  shortDescription: true,
  price: true,
  compareAtPrice: true,
  image: true,
  featured: true,
  newArrival: true,
  ratingAverage: true,
  ratingCount: true,
  stock: true,
  category: { select: { name: true, slug: true } },
  variants: {
    where: { isActive: true },
    select: { id: true, size: true, color: true, colorHex: true, stock: true },
    orderBy: { sortOrder: "asc" as const },
  },
} satisfies Prisma.ProductSelect;

export function toCardData(p: any): ProductCardData {
  const colors: { name: string; hex: string }[] = [];
  for (const v of p.variants ?? []) {
    if (v.color && !colors.some((c) => c.name === v.color)) {
      colors.push({ name: v.color, hex: v.colorHex || "#A9634A" });
    }
  }
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    shortDescription: p.shortDescription,
    price: p.price,
    compareAtPrice: p.compareAtPrice,
    image: p.image,
    category: p.category,
    featured: p.featured,
    newArrival: p.newArrival,
    ratingAverage: p.ratingAverage,
    ratingCount: p.ratingCount,
    sizes: (p.variants ?? []).filter((v: any) => v.stock > 0).map((v: any) => v.size),
    variantIds: Object.fromEntries((p.variants ?? []).map((v: any) => [v.size, v.id])),
    colors,
    stock: p.stock,
  };
}

export type ProductQuery = {
  id?: string;
  q?: string;
  category?: string;
  size?: string;
  color?: string;
  minPrice?: number;
  maxPrice?: number;
  onSale?: boolean;
  featured?: boolean;
  sort?: string;
  page?: number;
  limit?: number;
};

const SORT_MAP: Record<string, Prisma.ProductOrderByWithRelationInput[]> = {
  newest: [{ createdAt: "desc" }],
  "price-asc": [{ price: "asc" }],
  "price-desc": [{ price: "desc" }],
  rating: [{ ratingAverage: "desc" }],
  popular: [{ featured: "desc" }, { createdAt: "desc" }],
  name: [{ name: "asc" }],
};

export async function getProducts(query: ProductQuery = {}) {
  const where: Prisma.ProductWhereInput = { isActive: true };
  if (query.id) where.id = query.id;
  if (query.q) {
    const q = query.q.trim();
    where.OR = [
      { name: { contains: q } },
      { shortDescription: { contains: q } },
      { description: { contains: q } },
      { fabric: { contains: q } },
    ];
  }
  if (query.category) {
    const cat = await prisma.category.findFirst({
      where: { OR: [{ slug: query.category }, { id: query.category }] },
      include: { children: { select: { id: true } } },
    });
    if (cat) {
      where.categoryId = { in: [cat.id, ...cat.children.map((c) => c.id)] };
    } else {
      where.categoryId = "__none__";
    }
  }
  if (query.size || query.color) {
    const variantFilter: Prisma.ProductVariantWhereInput = { isActive: true };
    if (query.size) variantFilter.size = query.size;
    if (query.color) variantFilter.color = { contains: query.color };
    where.variants = { some: variantFilter };
  }
  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    where.price = {};
    if (query.minPrice !== undefined) (where.price as any).gte = query.minPrice;
    if (query.maxPrice !== undefined) (where.price as any).lte = query.maxPrice;
  }
  if (query.onSale) {
    where.compareAtPrice = { not: null };
  }
  if (query.featured) where.featured = true;

  const page = Math.max(1, query.page ?? 1);
  const limit = Math.min(48, Math.max(1, query.limit ?? 12));
  const orderBy = SORT_MAP[query.sort ?? ""] ?? SORT_MAP.popular;

  const [rows, total] = await Promise.all([
    prisma.product.findMany({
      where,
      select: cardSelect,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.product.count({ where }),
  ]);

  return {
    products: rows.map(toCardData),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getFeaturedProducts(limit = 8) {
  const rows = await prisma.product.findMany({
    where: { isActive: true, featured: true },
    select: cardSelect,
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  return rows.map(toCardData);
}

export async function getProductBySlug(slug: string) {
  const p = await prisma.product.findFirst({
    where: { OR: [{ slug }, { id: slug }], isActive: true },
    include: {
      category: { select: { name: true, slug: true } },
      variants: { where: { isActive: true }, orderBy: { sortOrder: "asc" } },
      images: { orderBy: { sortOrder: "asc" } },
      sizeChart: { include: { rows: { orderBy: { sortOrder: "asc" } } } },
      reviews: { where: { isApproved: true }, orderBy: { createdAt: "desc" }, take: 12, include: { user: { select: { firstName: true, lastName: true, email: true } } } },
    },
  });
  return p;
}

export async function getCategories() {
  return prisma.category.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: true, children: true } } },
  });
}

export async function getCategoryBySlug(slug: string) {
  return prisma.category.findUnique({
    where: { slug },
    include: { children: { where: { isActive: true }, orderBy: { sortOrder: "asc" } } },
  });
}

export async function getRecommendations(productId: string, limit = 4) {
  const product = await prisma.product.findUnique({ where: { id: productId }, select: { categoryId: true } });
  const rows = await prisma.product.findMany({
    where: { isActive: true, id: { not: productId }, categoryId: product?.categoryId ?? undefined },
    select: cardSelect,
    orderBy: { ratingAverage: "desc" },
    take: limit,
  });
  if (rows.length >= limit) return rows.map(toCardData);
  const extra = await prisma.product.findMany({
    where: { isActive: true, id: { notIn: [productId, ...rows.map((r) => r.id)] } },
    select: cardSelect,
    take: limit - rows.length,
  });
  return [...rows, ...extra].map(toCardData);
}

export async function getFacets() {
  const [categories, sizes, colors, price] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true },
      select: { id: true, name: true, slug: true, parentId: true, _count: { select: { products: true } } },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
    prisma.productVariant.findMany({ where: { isActive: true }, select: { size: true }, distinct: ["size"] }),
    prisma.productVariant.findMany({ where: { isActive: true, color: { not: "" } }, select: { color: true, colorHex: true }, distinct: ["color"] }),
    prisma.product.aggregate({ where: { isActive: true }, _min: { price: true }, _max: { price: true } }),
  ]);
  return {
    categories,
    sizes: sizes.map((s) => s.size).sort((a, b) => ["XS", "S", "M", "L", "XL"].indexOf(a) - ["XS", "S", "M", "L", "XL"].indexOf(b)),
    colors: colors,
    minPrice: Math.floor(price._min.price ?? 0),
    maxPrice: Math.ceil(price._max.price ?? 100),
  };
}
