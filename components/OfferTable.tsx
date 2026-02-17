"use client";

import { useMemo, useState } from "react";
import { ExternalLink } from "lucide-react";
import { Offer } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface OfferTableProps {
  offers: Offer[];
  onView: (offer: Offer) => void;
  onReanalyze: (offer: Offer) => void;
  onDelete: (id: string) => void;
  loadingId?: string | null;
}

type SortKey = "created_at" | "expert" | "niche" | "url";

export default function OfferTable({ offers, onView, onReanalyze, onDelete, loadingId }: OfferTableProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sort, setSort] = useState<{ key: SortKey; asc: boolean }>({ key: "created_at", asc: false });

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return offers
      .filter((offer) => {
        const matchesSearch = [offer.url, offer.expert, offer.niche].some((value) => (value || "").toLowerCase().includes(q));
        const matchesStatus = statusFilter === "all" ? true : offer.status === statusFilter;
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        const aVal = (a[sort.key] || "") as string;
        const bVal = (b[sort.key] || "") as string;
        return sort.asc ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      });
  }, [offers, search, statusFilter, sort]);

  const badgeClass: Record<string, string> = {
    pending: "bg-amber-500/20 text-amber-300",
    analyzed: "bg-emerald-500/20 text-emerald-300",
    error: "bg-red-500/20 text-red-300"
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 md:flex-row">
        <Input
          placeholder="Search by URL, expert, or niche"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="md:max-w-md"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-md border border-slate-700 bg-slate-900 px-3 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="analyzed">Analyzed</option>
          <option value="error">Error</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-800">
        <Table>
          <TableHeader>
            <TableRow>
              {[
                ["url", "URL"],
                ["expert", "Expert"],
                ["product_name", "Product Name"],
                ["price", "Price"],
                ["niche", "Niche"],
                ["headline", "Headline"],
                ["platform", "Platform"],
                ["status", "Status"],
                ["created_at", "Created At"],
                ["actions", "Actions"]
              ].map(([key, label]) => (
                <TableHead
                  key={key}
                  onClick={() => {
                    if (["created_at", "expert", "niche", "url"].includes(key)) {
                      const skey = key as SortKey;
                      setSort((prev) => ({ key: skey, asc: prev.key === skey ? !prev.asc : true }));
                    }
                  }}
                  className="cursor-pointer"
                >
                  {label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((offer) => (
              <TableRow key={offer.id}>
                <TableCell className="max-w-48 truncate">
                  <a href={offer.url} target="_blank" className="inline-flex items-center gap-1 text-blue-400 hover:underline" rel="noreferrer">
                    {offer.url}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </TableCell>
                <TableCell>{offer.expert || "-"}</TableCell>
                <TableCell>{offer.product_name || "-"}</TableCell>
                <TableCell>{offer.price || "-"}</TableCell>
                <TableCell>{offer.niche || "-"}</TableCell>
                <TableCell className="max-w-56 truncate">{offer.headline || "-"}</TableCell>
                <TableCell>{offer.platform || "-"}</TableCell>
                <TableCell>
                  <Badge className={badgeClass[offer.status] || "bg-slate-700"}>{offer.status}</Badge>
                </TableCell>
                <TableCell>{new Date(offer.created_at).toLocaleString()}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="secondary" onClick={() => onView(offer)}>
                      View Full
                    </Button>
                    <Button variant="outline" onClick={() => onReanalyze(offer)} disabled={loadingId === offer.id}>
                      Re-analyze
                    </Button>
                    <Button variant="destructive" onClick={() => onDelete(offer.id)} disabled={loadingId === offer.id}>
                      Delete
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
