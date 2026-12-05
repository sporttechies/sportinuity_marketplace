const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export type SellerRef = { slug: string; name: string };
export type ProductListItem = {
  slug: string; name: string; summary: string | null; brand: string | null; currency: string; featured: boolean;
  category: { slug: string; name: string } | null; coverUrl: string | null; vendor: SellerRef | null;
  priceFromCents: number | null; priceToCents: number | null; onSale: boolean; inStock: boolean;
};
export type ProductVariant = {
  id: string; name: string; options: Record<string, string>; priceCents: number; compareAtCents: number | null;
  inStock: boolean; available: number | null; maxQuantity: number;
};
export type ProductDetail = ProductListItem & {
  description: string | null; tags: string[]; images: { url: string; alt: string | null }[]; variants: ProductVariant[]; related: ProductListItem[];
};
export type Category = { slug: string; name: string; description: string | null; imageUrl: string | null; productCount: number };
export type Seller = { slug: string; name: string; description: string | null; logoUrl: string | null; country: string | null; city: string | null; websiteUrl: string | null };
export type ShopSettings = {
  currency: string; deliveryEnabled: boolean; deliveryFeeCents: number; freeDeliveryOverCents: number | null; deliveryInfo: string | null;
  pickupEnabled: boolean; pickupAddress: string | null; pickupInstructions: string | null;
};
export type CartLine = {
  variantId: string; quantity: number; issue: string | null; productName?: string; productSlug?: string; variantName?: string; options?: Record<string, string>;
  imageUrl?: string | null; unitPriceCents?: number; lineTotalCents?: number; currency?: string; maxQuantity?: number; sellerName?: string | null; vendorId?: string | null;
};
export type PricedCart = {
  lines: CartLine[]; currency: string | null; mixedCurrencies: boolean; subtotalCents: number; deliveryFeeCents: number | null; shippingIssue: string | null; totalCents: number; ok: boolean;
};
export type OrderShipment = { reference: string; sellerName: string; status: "pending" | "paid" | "shipped" | "completed" | "cancelled"; trackingInfo: string | null; shippedAt: string | null; completedAt: string | null };
export type PublicOrder = {
  reference: string; status: "pending" | "paid" | "shipped" | "completed" | "cancelled"; deliveryMethod: "delivery" | "pickup";
  shipping: { address: string | null; city: string | null; country: string | null; notes: string | null } | null;
  contactName: string; contactEmail: string | null; contactPhone: string | null; currency: string; subtotalCents: number; deliveryFeeCents: number; totalCents: number;
  itemCount: number; notes: string | null; cancelReason: string | null; createdAt: string;
  items: { productName: string; variantName: string; options: Record<string, string>; imageUrl: string | null; unitPriceCents: number; quantity: number; sellerName: string; shipment: string | null }[];
  shipments: OrderShipment[];
  invoice: { number: string; status: "issued" | "paid" | "void"; issuedAt: string; dueDate: string | null; paidAt: string | null } | null;
  pickup: { address: string | null; instructions: string | null } | null;
};
export type CheckoutInput = {
  contactName: string; contactEmail: string | null; contactPhone: string | null; deliveryMethod: "delivery" | "pickup";
  shipAddress: string | null; shipCity: string | null; shipCountry: string | null; shipNotes: string | null; notes: string | null;
  items: { variantId: string; quantity: number }[];
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function request<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/shop${path}`, {
      ...options,
      headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...(options.headers ?? {}) },
    });
  } catch {
    throw new ApiError("Can't reach the shop right now. Please try again in a moment.", 0);
  }
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new ApiError(body.message || "Something went wrong", response.status);
  }
  return response.json() as Promise<T>;
}

const qs = (params: Record<string, unknown>) => {
  const s = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => v !== undefined && v !== null && v !== "" && s.set(k, String(v)));
  const t = s.toString();
  return t ? `?${t}` : "";
};
const post = (body: unknown): RequestInit => ({ method: "POST", body: JSON.stringify(body) });

/** Catalogue reads (used by server components). Short caching keeps the shop fast while stock stays fresh. */
export const shop = {
  categories: async () => (await request<{ data: Category[] }>("/categories", { next: { revalidate: 60 } })).data,
  products: (p: { category?: string; q?: string; featured?: boolean; sort?: string; vendor?: string; limit?: number; offset?: number } = {}) =>
    request<{ data: ProductListItem[]; total: number }>(`/products${qs({ ...p, featured: p.featured ? "1" : "" })}`, { next: { revalidate: 30 } }),
  product: async (slug: string) => (await request<{ data: ProductDetail }>(`/products/${encodeURIComponent(slug)}`, { cache: "no-store" })).data,
  seller: async (slug: string) => (await request<{ data: Seller }>(`/vendors/${encodeURIComponent(slug)}`, { next: { revalidate: 60 } })).data,
  settings: async () => (await request<{ data: ShopSettings }>("/settings", { cache: "no-store" })).data,
};

/** Cart, checkout and order lookups (used in the browser). */
export const checkout = {
  price: async (items: { variantId: string; quantity: number }[], deliveryMethod: "delivery" | "pickup" | null) =>
    (await request<{ data: PricedCart }>("/cart/price", post({ items, deliveryMethod }))).data,
  placeOrder: async (b: CheckoutInput) =>
    (await request<{ data: { reference: string; status: string; totalCents: number; currency: string; itemCount: number } }>("/orders", post(b))).data,
  lookup: async (reference: string, contact: string) => (await request<{ data: PublicOrder }>("/orders/lookup", post({ reference, contact }))).data,
  invoicePdf: async (reference: string, contact: string) => {
    const r = await fetch(`${API_URL}/api/shop/orders/lookup/invoice.pdf`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reference, contact }) });
    if (!r.ok) throw new ApiError((await r.json().catch(() => ({}))).message || "Couldn't open the invoice", r.status);
    return r.blob();
  },
};
