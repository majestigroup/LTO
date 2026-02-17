"use client";

import { FormEvent, useEffect, useState } from "react";
import AnalyzeModal from "@/components/AnalyzeModal";
import OfferTable from "@/components/OfferTable";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cleanUrl, Offer, supabase } from "@/lib/supabase";
import { toast } from "sonner";

export default function DashboardPage() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [url, setUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const fetchOffers = async () => {
    const { data, error } = await supabase.from("offers").select("*").order("created_at", { ascending: false });
    if (error) {
      toast.error(error.message);
      return;
    }
    setOffers((data || []) as Offer[]);
  };

  useEffect(() => {
    fetchOffers();
  }, []);

  const analyze = async (offerId: string, targetUrl: string) => {
    setLoadingId(offerId);
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: offerId, url: targetUrl })
    });

    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      toast.error(data.error || "Failed to analyze offer.");
    } else {
      toast.success("Offer analyzed.");
    }

    await fetchOffers();
    setLoadingId(null);
  };

  const handleAddOffer = async (e: FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      const cleaned = cleanUrl(url);
      const { data, error } = await supabase
        .from("offers")
        .insert({ url, cleaned_url: cleaned, status: "pending" })
        .select("*")
        .single();

      if (error) throw error;
      setUrl("");
      toast.success("Offer added. Analysis started.");
      await fetchOffers();
      await analyze((data as Offer).id, cleaned);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Invalid URL or insert failed.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReanalyze = async (offer: Offer) => {
    await supabase.from("offers").update({ status: "pending" }).eq("id", offer.id);
    await analyze(offer.id, offer.cleaned_url || offer.url);
  };

  const handleDelete = async (id: string) => {
    setLoadingId(id);
    const { error } = await supabase.from("offers").delete().eq("id", id);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Offer deleted.");
      await fetchOffers();
    }
    setLoadingId(null);
  };

  return (
    <main className="mx-auto max-w-7xl p-4 md:p-8">
      <header className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-bold md:text-3xl">LTO Intel</h1>
        <Button className="hidden md:inline-flex" onClick={() => document.getElementById("hero-form")?.scrollIntoView({ behavior: "smooth" })}>
          Add New Offer
        </Button>
      </header>

      <Card id="hero-form" className="mb-8 border-blue-900/60 bg-slate-900">
        <CardContent className="p-6">
          <form onSubmit={handleAddOffer} className="space-y-3">
            <Input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste Facebook Ad URL or Landing Page URL"
              required
              className="h-14 text-base"
            />
            <Button type="submit" disabled={isSubmitting} className="h-12 w-full text-base font-semibold md:w-auto md:px-8">
              {isSubmitting ? "Adding..." : "Add & Analyze"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <OfferTable
        offers={offers}
        onView={(offer) => {
          setSelectedOffer(offer);
          setModalOpen(true);
        }}
        onReanalyze={handleReanalyze}
        onDelete={handleDelete}
        loadingId={loadingId}
      />

      <AnalyzeModal offer={selectedOffer} open={modalOpen} onOpenChange={setModalOpen} />
    </main>
  );
}
