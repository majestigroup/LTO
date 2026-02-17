"use client";

import { Offer } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface AnalyzeModalProps {
  offer: Offer | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function safeJsonArray(raw: string | null) {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function AnalyzeModal({ offer, open, onOpenChange }: AnalyzeModalProps) {
  if (!offer) return null;

  const bonuses = safeJsonArray(offer.bonuses_json);
  const orderBumps = safeJsonArray(offer.order_bumps_json);
  const sections = safeJsonArray(offer.sections_json);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{offer.product_name || "Offer Details"}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 md:grid-cols-2">
          {["expert", "price", "niche", "headline", "subheadline", "platform", "main_cta_text", "main_cta_color", "hero_media_type", "checkout_url"].map(
            (key) => (
              <Card key={key}>
                <CardHeader>
                  <CardTitle className="text-sm capitalize">{key.replaceAll("_", " ")}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-slate-300">{(offer as Record<string, string | null>)[key] || "-"}</CardContent>
              </Card>
            )
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Sections</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-300">{sections.length ? sections.join(", ") : "-"}</CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Bonuses</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-300">
            <pre className="whitespace-pre-wrap break-words">{JSON.stringify(bonuses, null, 2)}</pre>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Order Bumps</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-300">
            <pre className="whitespace-pre-wrap break-words">{JSON.stringify(orderBumps, null, 2)}</pre>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Raw Markdown</CardTitle>
          </CardHeader>
          <CardContent className="max-h-64 overflow-auto text-xs text-slate-300">
            <pre className="whitespace-pre-wrap break-words">{offer.raw_markdown || "-"}</pre>
          </CardContent>
        </Card>

        {offer.screenshot_url && (
          <Card>
            <CardHeader>
              <CardTitle>Screenshot</CardTitle>
            </CardHeader>
            <CardContent>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={offer.screenshot_url} alt="Offer screenshot" className="w-full rounded-md border border-slate-700" />
            </CardContent>
          </Card>
        )}
      </DialogContent>
    </Dialog>
  );
}
