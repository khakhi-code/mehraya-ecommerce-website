import { NextRequest, NextResponse } from "next/server";
import { getProducts } from "@/lib/queries";

export const dynamic = "force-dynamic";

const INTENTS: { words: string[]; reply: string; query: Record<string, string | number | boolean> }[] = [
  {
    words: ["wedding", "formal", "occasion", "eid", "party", "festive"],
    reply: "For a celebration, our embroidered kurta sets are the most-loved. The Emerald and Blush sets carry hand-finished detail that photographs beautifully.",
    query: { category: "women-pret", sort: "rating", limit: 4 },
  },
  {
    words: ["work", "office", "meeting", "everyday", "daily"],
    reply: "For everyday polish, I would start with a crisp cotton kurta or an oversized shirt, paired with a straight trouser. Comfortable, but still considered.",
    query: { q: "cotton", sort: "rating", limit: 4 },
  },
  {
    words: ["trouser", "pant", "jeans", "culotte", "bottom"],
    reply: "Our trouser edit covers wide-leg, straight and drawstring styles. Camel Wide-Leg and Charcoal Linen are the easiest to style across the week.",
    query: { category: "women-trousers", limit: 4 },
  },
  {
    words: ["men", "him", "groom", "kurta"],
    reply: "For him, the Camel Kurta & Waistcoat set is our strongest statement, while the Midnight Collared Kurta is a quieter, versatile choice.",
    query: { category: "men", limit: 4 },
  },
  {
    words: ["gift", "under", "budget", "affordable", "cheap"],
    reply: "Lovely gifts under $40: the Ivory Cotton Kurta, Black Drawstring Trousers and Checked Cotton Lounge Trousers are all easy wins.",
    query: { maxPrice: 40, sort: "rating", limit: 4 },
  },
  {
    words: ["new", "latest", "arrival", "trend"],
    reply: "The newest pieces this season are the Camel Waistcoat Co-ord and the Midnight Collared Kurta — both fresh from our recent drop.",
    query: { sort: "newest", limit: 4 },
  },
];

export async function POST(req: NextRequest) {
  const { message } = await req.json().catch(() => ({}));
  const text = String(message ?? "").toLowerCase().trim();
  if (!text) return NextResponse.json({ error: "Ask me anything about the collection." }, { status: 400 });

  const intent = INTENTS.find((i) => i.words.some((w) => text.includes(w))) ?? {
    reply: "I can help you find something for a specific occasion, a budget, or a particular piece. Try asking about wedding wear, everyday cotton, trousers, gifts or new arrivals.",
    query: { sort: "featured", limit: 4 },
  };
  const { products } = await getProducts({ ...intent.query, page: 1 } as never);
  return NextResponse.json({ reply: intent.reply, products: products.slice(0, 4) });
}
