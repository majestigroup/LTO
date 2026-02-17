import { NextResponse } from "next/server";
import FirecrawlApp from "@firecrawl/firecrawl-js";
import { supabase } from "@/lib/supabase";

const extractionSchema = {
  type: "object",
  properties: {
    expert: { type: "string" },
    product_name: { type: "string" },
    price: { type: "string" },
    niche: { type: "string" },
    headline: { type: "string" },
    subheadline: { type: "string" },
    hero_media_type: { type: "string", enum: ["image", "vsl", "youtube", "none"] },
    main_cta_text: { type: "string" },
    main_cta_color: { type: "string" },
    bonuses: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          type: { type: "string" },
          value: { type: "string" }
        }
      }
    },
    platform: { type: "string" },
    sections: { type: "array", items: { type: "string" } },
    checkout_url: { type: "string" },
    order_bumps: {
      type: "array",
      items: {
        type: "object",
        properties: {
          price: { type: "string" },
          type: { type: "string" },
          cta_text: { type: "string" }
        }
      }
    }
  }
};

const checkoutRegex = /(checkout|order|pay|cart|buy|purchase)/i;

function detectCheckoutUrl(markdown: string | undefined, baseUrl: string, extractedCheckout?: string) {
  if (extractedCheckout) return extractedCheckout;
  if (!markdown) return "";

  const linkRegex = /\((https?:\/\/[^)\s]+|\/[^)\s]+)\)/g;
  const links = [...markdown.matchAll(linkRegex)].map((m) => m[1]);
  const candidate = links.find((link) => checkoutRegex.test(link));
  if (!candidate) return "";

  if (candidate.startsWith("http")) return candidate;
  try {
    return new URL(candidate, baseUrl).toString();
  } catch {
    return "";
  }
}

export async function POST(req: Request) {
  try {
    const { id, url } = (await req.json()) as { id?: string; url?: string };
    if (!id || !url) {
      return NextResponse.json({ error: "id and url are required" }, { status: 400 });
    }

    const firecrawl = new FirecrawlApp({ apiKey: process.env.FIRECRAWL_API_KEY });

    const scrapeResult = await firecrawl.scrapeUrl(url, {
      formats: ["markdown", "screenshot"],
      extract: { schema: extractionSchema }
    });

    if (!scrapeResult.success) {
      await supabase.from("offers").update({ status: "error" }).eq("id", id);
      return NextResponse.json({ error: scrapeResult.error || "Firecrawl scrape failed." }, { status: 500 });
    }

    const markdown = scrapeResult.markdown || scrapeResult.data?.markdown || null;
    const screenshotUrl = scrapeResult.screenshot || scrapeResult.data?.screenshot || null;
    const extracted = scrapeResult.extract || scrapeResult.data?.extract || {};

    const checkoutUrl = detectCheckoutUrl(markdown || undefined, url, extracted.checkout_url);

    const payload = {
      status: "analyzed",
      expert: extracted.expert || null,
      product_name: extracted.product_name || null,
      price: extracted.price || null,
      niche: extracted.niche || null,
      headline: extracted.headline || null,
      subheadline: extracted.subheadline || null,
      hero_media_type: extracted.hero_media_type || null,
      main_cta_text: extracted.main_cta_text || null,
      main_cta_color: extracted.main_cta_color || null,
      bonuses_json: JSON.stringify(extracted.bonuses || []),
      order_bumps_json: JSON.stringify(extracted.order_bumps || []),
      platform: extracted.platform || null,
      sections_json: JSON.stringify(extracted.sections || []),
      checkout_url: checkoutUrl || null,
      raw_markdown: markdown,
      screenshot_url: screenshotUrl
    };

    const { error } = await supabase.from("offers").update(payload).eq("id", id);

    if (error) {
      await supabase.from("offers").update({ status: "error" }).eq("id", id);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unexpected analysis error." },
      { status: 500 }
    );
  }
}
