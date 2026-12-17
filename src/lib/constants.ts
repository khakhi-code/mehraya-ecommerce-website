export const SIZES = ["XS", "S", "M", "L", "XL"] as const;

export const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
] as const;

export const PAYMENT_METHODS = [
  { value: "cod", label: "Cash on Delivery", detail: "Pay when your order arrives" },
  { value: "bank_transfer", label: "Bank Transfer", detail: "Transfer and share a reference" },
  { value: "card", label: "Credit / Debit Card", detail: "Visa, Mastercard, Amex" },
  { value: "wallet", label: "JazzCash / Easypaisa", detail: "Pay from your mobile wallet" },
] as const;

export const STATUS_TRANSITIONS: Record<string, string[]> = {
  Pending: ["Confirmed", "Cancelled"],
  Confirmed: ["Processing", "Cancelled"],
  Processing: ["Shipped", "Cancelled"],
  Shipped: ["Delivered"],
  Delivered: [],
  Cancelled: [],
};

export const NAV_CATEGORIES = [
  {
    label: "Women",
    href: "/categories/women",
    image: "/images/categories/women.webp",
    children: [
      { label: "Pret & Kurta Sets", href: "/categories/women-pret", image: "/images/categories/women-pret.webp" },
      { label: "Trousers & Jeans", href: "/categories/women-trousers", image: "/images/categories/women-trousers.webp" },
    ],
  },
  {
    label: "Men",
    href: "/categories/men",
    image: "/images/categories/men.webp",
    children: [
      { label: "Kurta", href: "/categories/men-kurta", image: "/images/categories/men-kurta.webp" },
      { label: "Kameez Shalwar", href: "/categories/men-shalwar-kameez", image: "/images/categories/men-shalwar-kameez.webp" },
      { label: "Trousers", href: "/categories/men-trousers", image: "/images/categories/men-trousers.webp" },
    ],
  },
] as const;

export const FOOTER_LINKS = [
  {
    title: "Shop",
    links: [
      { label: "All collections", href: "/shop" },
      { label: "New arrivals", href: "/shop?sort=newest" },
      { label: "Women", href: "/categories/women" },
      { label: "Men", href: "/categories/men" },
      { label: "Best sellers", href: "/shop?sort=rating" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Contact us", href: "/contact" },
      { label: "Shipping & returns", href: "/shipping-returns" },
      { label: "Track your order", href: "/track-order" },
      { label: "FAQ", href: "/faq" },
      { label: "Size guide", href: "/faq#sizing" },
    ],
  },
  {
    title: "About",
    links: [
      { label: "Our story", href: "/about" },
      { label: "Privacy policy", href: "/privacy" },
      { label: "Terms of service", href: "/terms" },
      { label: "My account", href: "/account" },
    ],
  },
];
