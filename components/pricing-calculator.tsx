"use client";

import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Camera, Video, Layers, Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { InquiryForm } from "@/components/inquiry-form";

// ── Types ──────────────────────────────────────────────────────────────────

type CoverageKey = "photo" | "video" | "both";
type EventKey = "sangeet" | "mehndi" | "haldi" | "engagement";
type AddonKey = "second" | "drone" | "album" | "sde" | "rush" | "prints" | "pixieset";

interface PriceRange {
  low: number;
  high: number;
}

// ── Pricing Data ──────────────────────────────────────────────────────────

const BASE_PRICES: Record<CoverageKey, PriceRange & { label: string }> = {
  photo: { low: 4500, high: 6000, label: "Photography" },
  video: { low: 3500, high: 5000, label: "Cinematography" },
  both: { low: 7500, high: 9500, label: "Photo + Cinema" },
};

const EVENT_PRICES: Record<
  EventKey,
  Record<CoverageKey, PriceRange> & { label: string; description: string; hours: string }
> = {
  sangeet: {
    label: "Sangeet / Garba Night",
    description: "Music & dance celebration",
    hours: "Up to 8 hrs",
    photo: { low: 1500, high: 2200 },
    video: { low: 1200, high: 1800 },
    both: { low: 2200, high: 3200 },
  },
  mehndi: {
    label: "Mehndi Night",
    description: "Henna ceremony",
    hours: "Up to 6 hrs",
    photo: { low: 800, high: 1200 },
    video: { low: 600, high: 900 },
    both: { low: 1200, high: 1800 },
  },
  haldi: {
    label: "Haldi Ceremony",
    description: "Turmeric ritual",
    hours: "Up to 4 hrs",
    photo: { low: 600, high: 900 },
    video: { low: 500, high: 750 },
    both: { low: 900, high: 1400 },
  },
  engagement: {
    label: "Engagement Session",
    description: "Pre-wedding portraits",
    hours: "Up to 2 hrs",
    photo: { low: 800, high: 1200 },
    video: { low: 600, high: 900 },
    both: { low: 1200, high: 1800 },
  },
};

const ADDON_PRICES: Record<
  AddonKey,
  PriceRange & { label: string; description: string }
> = {
  second: { low: 700, high: 1000, label: "Second Shooter", description: "Additional angles per day" },
  drone: { low: 600, high: 800, label: "Aerial Drone", description: "Cinematic overhead footage" },
  album: { low: 1500, high: 2000, label: "Heirloom Album", description: "Lay-flat · 30–40 pages" },
  sde: { low: 750, high: 1000, label: "Same-Day Edit", description: "Highlight reel at reception" },
  rush: { low: 500, high: 500, label: "Rush Delivery", description: "2-week turnaround" },
  prints: { low: 800, high: 1100, label: "Fine Art Prints", description: "Gallery-ready set of 5" },
  pixieset: { low: 200, high: 400, label: "Pixieset Set Gallery", description: "Online gallery delivery and sharing" },
};

// ── Helpers ───────────────────────────────────────────────────────────────

function fmt(n: number) {
  return "$" + n.toLocaleString();
}

function fmtRange(low: number, high: number) {
  if (low === high) return fmt(low);
  return `${fmt(low)} – ${fmt(high)}`;
}

// ── Sub-components ────────────────────────────────────────────────────────

function StepLabel({ num, title }: { num: string; title: string }) {
  return (
    <div className="flex items-baseline gap-3 mb-5">
      <span className="text-[11px] font-medium text-primary tracking-[2px]">
        {num}
      </span>
      <h2 className="text-[17px] font-medium text-foreground tracking-tight">
        {title}
      </h2>
    </div>
  );
}

function SelectableCard({
  selected,
  onClick,
  children,
  className,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group relative w-full text-left rounded-xl border transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
        selected
          ? "border-primary bg-primary/8"
          : "border-border bg-card hover:border-border/80 hover:bg-card/80",
        className
      )}
    >
      {selected && (
        <span className="absolute top-3 right-3 flex h-5 w-5 items-center justify-center rounded-full bg-primary">
          <Check className="h-3 w-3 text-primary-foreground" strokeWidth={2.5} />
        </span>
      )}
      {children}
    </button>
  );
}

// ── Main Component ────────────────────────────────────────────────────────

export function PricingCalculator() {
  const [coverage, setCoverage] = useState<CoverageKey>("both");
  const [events, setEvents] = useState<Set<EventKey>>(new Set());
  const [addons, setAddons] = useState<Set<AddonKey>>(new Set());
  const [showForm, setShowForm] = useState(false);

  function toggleEvent(key: EventKey) {
    setEvents((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  }

  function toggleAddon(key: AddonKey) {
    setAddons((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  }

  const quote = useMemo(() => {
    let low = BASE_PRICES[coverage].low;
    let high = BASE_PRICES[coverage].high;
    const lines: Array<{ label: string; low: number; high: number; included?: boolean }> = [
      { label: BASE_PRICES[coverage].label, low: BASE_PRICES[coverage].low, high: BASE_PRICES[coverage].high },
      { label: "Ceremony & Reception", low: 0, high: 0, included: true },
    ];

    for (const k of events) {
      const p = EVENT_PRICES[k][coverage];
      low += p.low;
      high += p.high;
      lines.push({ label: EVENT_PRICES[k].label, low: p.low, high: p.high });
    }
    for (const k of addons) {
      const p = ADDON_PRICES[k];
      low += p.low;
      high += p.high;
      lines.push({ label: ADDON_PRICES[k].label, low: p.low, high: p.high });
    }
    return { low, high, lines };
  }, [coverage, events, addons]);

  const coverageOptions: Array<{ key: CoverageKey; icon: React.ReactNode; label: string; from: string }> = [
    { key: "photo", icon: <Camera className="h-5 w-5" />, label: "Photography", from: "From $4,500" },
    { key: "video", icon: <Video className="h-5 w-5" />, label: "Cinematography", from: "From $3,500" },
    { key: "both", icon: <Layers className="h-5 w-5" />, label: "Photo + Cinema", from: "From $7,500" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-4 py-12 lg:py-16">

        {/* Header */}
        <div className="mb-12 lg:mb-16">
          <p className="mb-4 flex items-center gap-2.5 text-[10px] font-medium tracking-[3px] uppercase text-primary">
            <span className="h-px w-6 bg-primary" />
            AJ Studios Inc. · Est. 1996
          </p>
          <h1 className="font-[family-name:var(--font-cormorant)] text-5xl font-light tracking-tight text-foreground lg:text-6xl leading-[1.1]">
            Build Your <em className="italic text-primary">Perfect</em>
            <br className="hidden sm:block" /> Wedding Package
          </h1>
          <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-muted-foreground">
            Three decades. 850+ South Asian weddings across Southern California.
            Configure your coverage and we&apos;ll craft a custom proposal together.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_360px] lg:gap-12 lg:items-start">

          {/* ── Left: Configurator ── */}
          <div className="space-y-10">

            {/* Step 1: Coverage */}
            <section>
              <StepLabel num="01" title="Coverage Type" />
              <div className="grid grid-cols-3 gap-3">
                {coverageOptions.map(({ key, icon, label, from }) => (
                  <SelectableCard
                    key={key}
                    selected={coverage === key}
                    onClick={() => setCoverage(key)}
                    className="p-4"
                  >
                    <div
                      className={cn(
                        "mb-3 transition-colors duration-150",
                        coverage === key ? "text-primary" : "text-muted-foreground"
                      )}
                    >
                      {icon}
                    </div>
                    <div
                      className={cn(
                        "text-[15px] font-medium leading-tight mb-1",
                        coverage === key ? "text-foreground" : "text-foreground/80"
                      )}
                    >
                      {label}
                    </div>
                    <div className="text-[12px] text-muted-foreground">{from}</div>
                  </SelectableCard>
                ))}
              </div>
            </section>

            {/* Step 2: Events */}
            <section>
              <StepLabel num="02" title="Events to Cover" />
              <div className="space-y-2">

                {/* Locked: Ceremony */}
                <div className="flex items-center gap-4 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3.5 opacity-80">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-primary/20 border border-primary/40">
                    <Check className="h-3 w-3 text-primary" strokeWidth={2.5} />
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-[15px] font-medium leading-tight">
                      Ceremony &amp; Reception
                    </div>
                    <div className="text-[12px] text-muted-foreground">Main wedding day (includes Baraat) · Full coverage · Always included</div>
                  </div>
                  <span className="text-[12px] font-medium text-primary shrink-0">Included</span>
                </div>

                {(Object.keys(EVENT_PRICES) as EventKey[]).map((key) => {
                  const ev = EVENT_PRICES[key];
                  const isSelected = events.has(key);
                  const price = ev[coverage];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleEvent(key)}
                      className={cn(
                        "w-full flex items-center gap-4 rounded-xl border px-4 py-3.5 text-left transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                        isSelected
                          ? "border-primary bg-primary/8"
                          : "border-border bg-card hover:border-border/80"
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all duration-150",
                          isSelected
                            ? "bg-primary border-primary"
                            : "border-border/60 bg-transparent"
                        )}
                      >
                        {isSelected && (
                          <Check className="h-3 w-3 text-primary-foreground" strokeWidth={2.5} />
                        )}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div
                          className={cn(
                            "text-[15px] font-medium leading-tight",
                            isSelected ? "text-foreground" : "text-foreground/80"
                          )}
                        >
                          {ev.label}
                        </div>
                        <div className="text-[12px] text-muted-foreground">
                          {ev.description} · {ev.hours}
                        </div>
                      </div>
                      <span
                        className={cn(
                          "text-[12px] shrink-0 transition-colors duration-150",
                          isSelected ? "text-primary" : "text-muted-foreground"
                        )}
                      >
                        +{fmt(price.low)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 3: Add-ons */}
            <section>
              <StepLabel num="03" title="Enhancements" />
              <div className="grid grid-cols-2 gap-2.5">
                {(Object.keys(ADDON_PRICES) as AddonKey[]).map((key) => {
                  const addon = ADDON_PRICES[key];
                  const isSelected = addons.has(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleAddon(key)}
                      className={cn(
                        "relative flex flex-col gap-1.5 rounded-xl border px-4 py-3.5 text-left transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                        isSelected
                          ? "border-primary bg-primary/8"
                          : "border-border bg-card hover:border-border/80"
                      )}
                    >
                      {isSelected && (
                        <span className="absolute top-2.5 right-2.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary">
                          <Check className="h-2.5 w-2.5 text-primary-foreground" strokeWidth={3} />
                        </span>
                      )}
                      <div
                        className={cn(
                          "text-[14px] font-medium leading-tight pr-5",
                          isSelected ? "text-foreground" : "text-foreground/80"
                        )}
                      >
                        {addon.label}
                      </div>
                      <div className="text-[12px] text-muted-foreground">{addon.description}</div>
                      <div
                        className={cn(
                          "text-[11px] mt-0.5 transition-colors duration-150",
                          isSelected ? "text-primary" : "text-muted-foreground"
                        )}
                      >
                        +{fmtRange(addon.low, addon.high)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

          </div>

          {/* ── Right: Quote Panel ── */}
          <div className="lg:sticky lg:top-8">
            <Card className="border-border/60 bg-card shadow-xl shadow-black/40">
              <CardContent className="p-6 space-y-6">

                {/* Quote header */}
                <div>
                  <p className="text-[10px] font-medium tracking-[3px] uppercase text-primary mb-1.5">
                    Estimated Investment
                  </p>
                  <div className="text-[40px] font-light leading-none tracking-tight text-foreground">
                    <span className="text-primary">{fmt(quote.low)}</span>
                    <span className="text-muted-foreground text-[26px] mx-1.5">–</span>
                    <span className="text-primary">{fmt(quote.high)}</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground italic mt-2">
                    Range reflects scope · exact quote at consultation
                  </p>
                </div>

                <Separator className="bg-border/60" />

                {/* Line items */}
                <div className="space-y-2.5">
                  {quote.lines.map((line, i) => (
                    <div key={i} className="flex items-baseline justify-between gap-3">
                      <span
                        className={cn(
                          "text-[13px]",
                          i === 0 ? "text-foreground font-medium" : "text-muted-foreground"
                        )}
                      >
                        {line.label}
                      </span>
                      <span className="text-[12px] text-muted-foreground shrink-0">
                        {line.included ? "Included" : fmtRange(line.low, line.high)}
                      </span>
                    </div>
                  ))}
                </div>

                <Separator className="bg-border/60" />

                {/* Trust stats */}
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { num: "850+", label: "Weddings" },
                    { num: "30", label: "Years" },
                    { num: "SoCal", label: "Artesia, CA" },
                  ].map(({ num, label }) => (
                    <div
                      key={label}
                      className="rounded-lg border border-border/40 bg-muted/20 px-3 py-2.5 text-center"
                    >
                      <div className="text-[20px] font-medium text-primary leading-none mb-1">
                        {num}
                      </div>
                      <div className="text-[9px] font-medium tracking-[1.5px] uppercase text-muted-foreground">
                        {label}
                      </div>
                    </div>
                  ))}
                </div>

                {/* CTA / Inquiry Form */}
                {!showForm ? (
                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={() => setShowForm(true)}
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-[12px] font-medium tracking-[2px] uppercase text-primary-foreground transition-all duration-150 hover:opacity-90 hover:-translate-y-px hover:shadow-[0_8px_24px_rgba(184,151,58,0.25)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Request a Consultation
                      <ChevronDown className="h-3.5 w-3.5 opacity-70" />
                    </button>
                    <p className="text-center text-[12px] italic text-muted-foreground">
                      Typically responds within 30 minutes · No obligation
                    </p>
                  </div>
                ) : (
                  <div className="border-t border-border/60 pt-5">
                    <InquiryForm
                      packageSummary={[
                        BASE_PRICES[coverage].label,
                        "Ceremony & Reception",
                        ...Array.from(events).map((k) => EVENT_PRICES[k].label),
                        ...Array.from(addons).map((k) => ADDON_PRICES[k].label),
                      ].join(" · ")}
                      estimateLow={quote.low}
                      estimateHigh={quote.high}
                    />
                  </div>
                )}

                {/* Selected tags */}
                {!showForm && (events.size > 0 || addons.size > 0) && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {Array.from(events).map((k) => (
                      <Badge
                        key={k}
                        variant="secondary"
                        className="text-[10px] bg-primary/10 text-primary border-primary/20 hover:bg-primary/15"
                      >
                        {EVENT_PRICES[k].label}
                      </Badge>
                    ))}
                    {Array.from(addons).map((k) => (
                      <Badge
                        key={k}
                        variant="secondary"
                        className="text-[10px] bg-secondary text-secondary-foreground border-border/40"
                      >
                        {ADDON_PRICES[k].label}
                      </Badge>
                    ))}
                  </div>
                )}

              </CardContent>
            </Card>
          </div>

        </div>
      </div>
    </div>
  );
}
