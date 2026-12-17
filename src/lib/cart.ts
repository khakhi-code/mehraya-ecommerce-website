import { prisma } from "./db";
import { getCurrentUser, getGuestId } from "./auth";
import { getStoreSettings } from "./money";
import type { Coupon } from "@prisma/client";

export async function getCartRecord(create = false) {
  const user = await getCurrentUser();
  if (user) {
    const existing = await prisma.cart.findUnique({ where: { userId: user.id } });
    if (existing) return existing;
    if (!create) return null;
    return prisma.cart.create({ data: { userId: user.id } });
  }
  const guestId = await getGuestId();
  const existing = await prisma.cart.findUnique({ where: { sessionId: guestId } });
  if (existing) return existing;
  if (!create) return null;
  return prisma.cart.create({ data: { sessionId: guestId } });
}

export function unitPrice(variant: { price: number | null } | null, product: { price: number }) {
  return variant?.price ?? product.price;
}

export async function getCartData() {
  const cart = await getCartRecord(false);
  if (!cart) {
    const settings = await getStoreSettings();
    return {
      items: [],
      subtotal: 0,
      shipping: 0,
      discount: 0,
      total: 0,
      itemCount: 0,
      freeShippingRemaining: settings.freeShippingThreshold ?? 0,
      settings,
      cartId: null as string | null,
    };
  }
  const settings = await getStoreSettings();
  const items = await prisma.cartItem.findMany({
    where: { cartId: cart.id },
    include: {
      product: { select: { id: true, name: true, slug: true, price: true, image: true, shortDescription: true } },
      variant: true,
    },
    orderBy: { createdAt: "desc" },
  });
  const detailed = items.map((item) => ({
    id: item.id,
    quantity: item.quantity,
    product: item.product,
    variant: item.variant ? { id: item.variant.id, size: item.variant.size, color: item.variant.color, stock: item.variant.stock } : null,
    price: unitPrice(item.variant, item.product),
    subtotal: unitPrice(item.variant, item.product) * item.quantity,
  }));
  const subtotal = detailed.reduce((sum, i) => sum + i.subtotal, 0);
  const shipping =
    subtotal === 0 || (settings.freeShippingThreshold !== null && subtotal >= settings.freeShippingThreshold)
      ? 0
      : settings.standardShippingFee;
  return {
    items: detailed,
    subtotal,
    shipping,
    discount: 0,
    total: subtotal + shipping,
    itemCount: detailed.reduce((sum, i) => sum + i.quantity, 0),
    freeShippingRemaining: Math.max(0, (settings.freeShippingThreshold ?? 0) - subtotal),
    settings,
    cartId: cart.id,
  };
}

export async function addToCart(productId: string, variantId?: string | null, quantity = 1) {
  const cart = await getCartRecord(true);
  if (!cart) throw new Error("Could not start a cart.");
  const product = await prisma.product.findUnique({ where: { id: productId }, include: { variants: true } });
  if (!product || !product.isActive) throw new Error("This product is no longer available.");
  const variant = variantId ? await prisma.productVariant.findUnique({ where: { id: variantId } }) : null;
  if (variantId && (!variant || variant.productId !== productId || !variant.isActive)) {
    throw new Error("Invalid size selection.");
  }
  const available = variant ? variant.stock : product.stock;
  const existing = await prisma.cartItem.findFirst({ where: { cartId: cart.id, productId, variantId: variant?.id ?? null } });
  const desired = (existing?.quantity ?? 0) + quantity;
  if (desired > available) throw new Error(`Only ${available} available in this size.`);

  const item = existing
    ? await prisma.cartItem.update({ where: { id: existing.id }, data: { quantity: desired } })
    : await prisma.cartItem.create({ data: { cartId: cart.id, productId, variantId: variant?.id ?? null, quantity } });
  await prisma.cart.update({ where: { id: cart.id }, data: { updatedAt: new Date() } });
  return item;
}

export async function updateCartItem(itemId: string, quantity: number) {
  const cart = await getCartRecord(false);
  if (!cart) throw new Error("Cart not found.");
  const item = await prisma.cartItem.findFirst({ where: { id: itemId, cartId: cart.id }, include: { variant: true, product: true } });
  if (!item) throw new Error("Item not found.");
  if (quantity <= 0) {
    await prisma.cartItem.delete({ where: { id: item.id } });
    return;
  }
  const available = item.variant ? item.variant.stock : item.product.stock;
  if (quantity > available) throw new Error(`Only ${available} available.`);
  await prisma.cartItem.update({ where: { id: item.id }, data: { quantity } });
}

export async function removeCartItem(itemId: string) {
  const cart = await getCartRecord(false);
  if (!cart) return;
  await prisma.cartItem.deleteMany({ where: { id: itemId, cartId: cart.id } });
}

export async function clearCart(cartId?: string) {
  const cart = cartId ? await prisma.cart.findUnique({ where: { id: cartId } }) : await getCartRecord(false);
  if (!cart) return;
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
}

export function computeDiscount(coupon: Coupon | null, subtotal: number) {
  if (!coupon || !coupon.isActive) return 0;
  if (coupon.validFrom && coupon.validFrom > new Date()) return 0;
  if (coupon.validUntil && coupon.validUntil < new Date()) return 0;
  if (coupon.usageLimit !== null && coupon.timesUsed >= coupon.usageLimit) return 0;
  if (subtotal < coupon.minOrderAmount) return 0;
  const raw = coupon.discountType === "percent" ? (subtotal * coupon.value) / 100 : coupon.value;
  return Math.min(raw, coupon.maxDiscountAmount ?? raw, subtotal);
}

export async function mergeGuestCart(userId: string) {
  const guestId = (await import("./auth")).getGuestId;
  const guestSession = await guestId();
  const guestCart = await prisma.cart.findUnique({ where: { sessionId: guestSession } });
  if (!guestCart) return 0;
  const items = await prisma.cartItem.findMany({ where: { cartId: guestCart.id } });
  if (items.length === 0) return 0;

  const userCart = (await prisma.cart.findUnique({ where: { userId } })) ?? (await prisma.cart.create({ data: { userId } }));
  let merged = 0;
  for (const item of items) {
    const existing = await prisma.cartItem.findFirst({
      where: { cartId: userCart.id, productId: item.productId, variantId: item.variantId },
    });
    if (existing) {
      await prisma.cartItem.update({ where: { id: existing.id }, data: { quantity: { increment: item.quantity } } });
    } else {
      await prisma.cartItem.create({
        data: { cartId: userCart.id, productId: item.productId, variantId: item.variantId, quantity: item.quantity },
      });
    }
    merged++;
  }
  await prisma.cart.update({ where: { id: guestCart.id }, data: { isActive: false, sessionId: `${guestSession}-merged-${Date.now()}` } });
  return merged;
}
