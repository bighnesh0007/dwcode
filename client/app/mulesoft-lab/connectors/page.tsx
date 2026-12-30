"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { CONNECTORS } from "@dwcode/shared";
import { ConnectorCard } from "@/components/mulesoft-lab/ConnectorCard";

const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "core", label: "Core" },
  { id: "messaging", label: "Messaging" },
  { id: "database", label: "Database" },
  { id: "saas", label: "SaaS" },
  { id: "protocol", label: "Protocol" },
  { id: "utility", label: "Utility" },
];

export default function ConnectorsReferencePage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  const filtered = CONNECTORS.filter((c) => {
    if (category !== "all" && c.category !== category) return false;
    if (search && !c.label.toLowerCase().includes(search.toLowerCase()) && !c.description.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="container max-w-screen-lg mx-auto py-10 px-4 space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/mulesoft-lab">
          <Button variant="ghost" size="icon"><ArrowLeft className="w-4 h-4" /></Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Connector Reference</h1>
          <p className="text-muted-foreground text-sm">
            {CONNECTORS.length} MuleSoft connectors with operations and use cases
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search connectors…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1">
          {CATEGORIES.map((cat) => (
            <Badge
              key={cat.id}
              variant={category === cat.id ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => setCategory(cat.id)}
            >
              {cat.label}
            </Badge>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((connector) => (
          <ConnectorCard key={connector.id} connector={connector} />
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="text-center text-muted-foreground py-8">No connectors match your search.</p>
      )}
    </div>
  );
}
