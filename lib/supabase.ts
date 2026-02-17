import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Missing Supabase environment variables.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false
  }
});

export type OfferStatus = "pending" | "analyzed" | "error";

export interface Offer {
  id: string;
  url: string;
  cleaned_url: string | null;
  status: OfferStatus;
  expert: string | null;
  product_name: string | null;
  price: string | null;
  niche: string | null;
  headline: string | null;
  subheadline: string | null;
  hero_media_type: "image" | "vsl" | "youtube" | "none" | null;
  main_cta_text: string | null;
  main_cta_color: string | null;
  bonuses_json: string | null;
  order_bumps_json: string | null;
  platform: string | null;
  sections_json: string | null;
  checkout_url: string | null;
  raw_markdown: string | null;
  screenshot_url: string | null;
  created_at: string;
}

export function cleanUrl(input: string): string {
  const parsed = new URL(input.trim());
  const params = parsed.searchParams;
  [...params.keys()].forEach((key) => {
    if (key.toLowerCase().startsWith("utm_")) {
      params.delete(key);
    }
  });
  parsed.search = params.toString();
  return parsed.toString();
}
