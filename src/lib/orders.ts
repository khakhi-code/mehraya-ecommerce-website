import { prisma } from "./db";
import { getCurrentUser } from "./auth";
import { getCartRecord, unitPrice, computeDiscount } from "./cart";
import { getStoreSettings } from "./money";
import { orderNumber } from "./utils";

export type CheckoutInput = {
  email: string;
  phone: string;
  shippingName: string;
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postalCode: string;
  country?: string;
  paymentMethod: string;
  paymentReference?: string;
  couponCode?: string;
  notes?: string;
};

const VALID_METHODS = ["cod", "bank_transfer", "card", "wallet"];

export async function createOrder(input: CheckoutInput) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Please sign in or create an account to place your order.");
  const cart = await getCartRecord(false);
  if (!cart) throw new Error("Your bag is empty.");
  const items = await prisma.cartItem.findMany({
    where: { cartId: cart.id },
    include: { product: true, variant: true },
  });
  if (items.length === 0) throw new Error("Your bag is empty.");

  for (const field of ["email", "phone", "shippingName", "line1", "city", "postalCode"] as const) {
    if (!String(input[field] ?? "").trim()) throw new Error(`Please complete ${field === "line1" ? "your address" : field}.`);
  }
  if (!/^\S+@\S+\.\S+$/.test(input.email)) throw new Error("Enter a valid email address.");
  if (!VALID_METHODS.includes(input.paymentMethod)) throw new Error("Choose a payment method.");

  const settings = await getStoreSettings();
  if (input.paymentMethod === "cod" && !settings.codEnabled) throw new Error("Cash on Delivery is unavailable.");
  if (input.paymentMethod === "card" && !settings.cardEnabled) throw new Error("Card payments are not enabled yet.");
  if (input.paymentMethod === "bank_transfer" && !settings.bankTransferEnabled) throw new Error("Bank transfer is unavailable.");
  if (input.paymentMethod === "wallet" && !settings.walletEnabled) throw new Error("Wallet payments are unavailable.");
  if (input.paymentMethod === "bank_transfer" && !String(input.paymentReference ?? "").trim()) {
    throw new Error("Enter your bank transfer reference.");
  }

  const coupon = input.couponCode
    ? await prisma.coupon.findUnique({ where: { code: input.couponCode.toUpperCase().trim() } })
    : null;

  const result = await prisma.$transaction(async (tx) => {
    const freshItems = await tx.cartItem.findMany({
      where: { cartId: cart.id },
      include: { product: true, variant: true },
    });
    const subtotal = freshItems.reduce(
      (sum, item) => sum + unitPrice(item.variant, item.product) * item.quantity,
      0
    );
    const discount = computeDiscount(coupon, subtotal);
    const shipping =
      subtotal === 0 || (settings.freeShippingThreshold !== null && subtotal >= settings.freeShippingThreshold)
        ? 0
        : settings.standardShippingFee;

    for (const item of freshItems) {
      const available = item.variant ? item.variant.stock : item.product.stock;
      if (item.quantity > available) throw new Error(`Only ${available} left of ${item.product.name}.`);
      if (item.variant) {
        await tx.productVariant.update({ where: { id: item.variant.id }, data: { stock: { decrement: item.quantity } } });
      }
      await tx.product.update({ where: { id: item.product.id }, data: { stock: { decrement: item.quantity } } });
    }

    const order = await tx.order.create({
      data: {
        orderNumber: orderNumber(),
        userId: user.id,
        guestToken: null,
        email: input.email.toLowerCase().trim(),
        status: "Pending",
        paymentStatus: input.paymentMethod === "cod" || input.paymentMethod === "wallet" ? "Pending" : "Pending",
        paymentMethod: input.paymentMethod,
        paymentReference: input.paymentReference ? String(input.paymentReference) : null,
        couponCode: coupon && discount > 0 ? coupon.code : null,
        totalPrice: Math.max(0, subtotal - discount + shipping),
        shippingCost: shipping,
        discountAmount: discount,
        shippingName: input.shippingName,
        shippingLine1: input.line1,
        shippingLine2: input.line2 ?? "",
        shippingCity: input.city,
        shippingState: input.state ?? "",
        shippingPostalCode: String(input.postalCode).replace(/\D/g, ""),
        shippingCountry: input.country ?? "Pakistan",
        shippingPhone: input.phone,
        notes: input.notes ? String(input.notes).slice(0, 500) : null,
        items: {
          create: freshItems.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            productName: item.product.name,
            productPrice: unitPrice(item.variant, item.product),
            variantSize: item.variant?.size ?? null,
            variantColor: item.variant?.color ?? null,
            variantSku: item.variant?.sku ?? null,
            quantity: item.quantity,
          })),
        },
        events: {
          create: { status: "Pending", note: "Order placed" },
        },
      },
    });
    if (coupon && discount > 0) {
      await tx.coupon.update({ where: { id: coupon.id }, data: { timesUsed: { increment: 1 } } });
    }
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
    await tx.cart.update({ where: { id: cart.id }, data: { isActive: false } });
    return order;
  });

  return {
    id: result.id,
    orderNumber: result.orderNumber,
    total: result.totalPrice,
    guestToken: result.guestToken,
    trackUrl: `/track-order?number=${result.orderNumber}&email=${encodeURIComponent(result.email)}${result.guestToken ? `&token=${result.guestToken}` : ""}`,
  };
}

type CouponResult =
  | { valid: false; message: string }
  | { valid: true; code: string; discount: number; description: string };

export async function validateCoupon(code: string, subtotal: number): Promise<CouponResult> {
  const coupon = await prisma.coupon.findUnique({ where: { code: code.toUpperCase().trim() } });
  if (!coupon || !coupon.isActive) return { valid: false, message: "That code is not valid." };
  if (coupon.validFrom && coupon.validFrom > new Date()) return { valid: false, message: "That code is not active yet." };
  if (coupon.validUntil && coupon.validUntil < new Date()) return { valid: false, message: "That code has expired." };
  if (coupon.usageLimit !== null && coupon.timesUsed >= coupon.usageLimit) return { valid: false, message: "That code has been used up." };
  if (subtotal < coupon.minOrderAmount) {
    return { valid: false, message: `Add ${(coupon.minOrderAmount - subtotal).toFixed(2)} more to use this code.` };
  }
  const discount = computeDiscount(coupon, subtotal);
  return { valid: true, code: coupon.code, discount, description: coupon.description };
}

export async function cancelOrder(orderId: string) {
  const user = await getCurrentUser();
  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order) throw new Error("Order not found.");
  if (order.status !== "Pending" && order.status !== "Confirmed" && order.status !== "Processing") {
    throw new Error("This order can no longer be cancelled.");
  }
  if (order.userId && user?.id !== order.userId && !user?.isAdmin) throw new Error("Not allowed.");
  await prisma.$transaction(async (tx) => {
    for (const item of order.items) {
      if (item.productId) await tx.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } });
      if (item.variantId) await tx.productVariant.update({ where: { id: item.variantId }, data: { stock: { increment: item.quantity } } });
    }
    await tx.order.update({
      where: { id: order.id },
      data: {
        status: "Cancelled",
        paymentStatus: order.paymentStatus === "Paid" ? "Refunded" : "Cancelled",
      },
    });
    await tx.orderEvent.create({ data: { orderId: order.id, status: "Cancelled", note: "Cancelled by customer" } });
  });
  return true;
}
