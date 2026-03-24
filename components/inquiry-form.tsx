"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Loader2, CheckCircle } from "lucide-react";
import { useState } from "react";

// ── Schema ─────────────────────────────────────────────────────────────────

export const inquirySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email"),
  phone: z
    .string()
    .regex(/^[0-9\s\-\+\(\)]{7,15}$/, "Please enter a valid phone number")
    .optional()
    .or(z.literal("")),
  weddingDate: z
    .string()
    .min(1, "Please select an approximate wedding date")
    .refine((val) => {
      const date = new Date(val);
      return date > new Date();
    }, "Wedding date must be in the future"),
  guestCount: z
    .enum(["under-100", "100-200", "200-350", "350-plus"])
    .refine((v) => !!v, { message: "Please select an approximate guest count" }),
  venue: z.string().min(2, "Please enter a venue or city").max(120),
  message: z
    .string()
    .max(600, "Please keep your message under 600 characters")
    .optional(),
});

export type InquiryFormValues = z.infer<typeof inquirySchema>;

// ── Props ──────────────────────────────────────────────────────────────────

interface InquiryFormProps {
  packageSummary: string;
  estimateLow: number;
  estimateHigh: number;
}

// ── Component ──────────────────────────────────────────────────────────────

export function InquiryForm({
  packageSummary,
  estimateLow,
  estimateHigh,
}: InquiryFormProps) {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<InquiryFormValues>({
    resolver: zodResolver(inquirySchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      weddingDate: "",
      guestCount: undefined,
      venue: "",
      message: "",
    },
  });

  async function onSubmit(values: InquiryFormValues) {
    setSubmitting(true);
    try {
      const res = await fetch("/api/inquire", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, packageSummary, estimateLow, estimateHigh }),
      });
      if (!res.ok) throw new Error("Request failed");
      setSubmitted(true);
    } catch {
      form.setError("root", { message: "Something went wrong — please try again." });
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-10 text-center">
        <CheckCircle className="h-10 w-10 text-primary" strokeWidth={1.5} />
        <div>
          <p className="text-[15px] font-medium text-foreground">
            We&apos;ll be in touch soon
          </p>
          <p className="mt-1 text-[13px] text-muted-foreground">
            AJ Studios typically responds within 30 minutes during business hours.
          </p>
        </div>
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">

        {/* Package summary pill */}
        <div className="rounded-lg border border-primary/20 bg-primary/5 px-3.5 py-2.5">
          <p className="text-[11px] font-medium uppercase tracking-[1.5px] text-primary mb-0.5">
            Selected Package
          </p>
          <p className="text-[13px] text-foreground/80">{packageSummary}</p>
          <p className="text-[12px] text-primary mt-0.5 font-medium">
            Est. ${estimateLow.toLocaleString()} – ${estimateHigh.toLocaleString()}
          </p>
        </div>

        {/* Name + Email */}
        <div className="grid grid-cols-2 gap-3">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[12px] text-muted-foreground">Full Name</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Priya & Arjun"
                    className={inputCls}
                    {...field}
                  />
                </FormControl>
                <FormMessage className="text-[11px]" />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[12px] text-muted-foreground">Email</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    className={inputCls}
                    {...field}
                  />
                </FormControl>
                <FormMessage className="text-[11px]" />
              </FormItem>
            )}
          />
        </div>

        {/* Phone + Date */}
        <div className="grid grid-cols-2 gap-3">
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[12px] text-muted-foreground">
                  Phone <span className="text-muted-foreground/50">(optional)</span>
                </FormLabel>
                <FormControl>
                  <Input
                    type="tel"
                    placeholder="(310) 555-0100"
                    className={inputCls}
                    {...field}
                  />
                </FormControl>
                <FormMessage className="text-[11px]" />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="weddingDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[12px] text-muted-foreground">Wedding Date</FormLabel>
                <FormControl>
                  <Input
                    type="date"
                    className={cn(inputCls, "text-foreground/70")}
                    min={new Date().toISOString().split("T")[0]}
                    {...field}
                  />
                </FormControl>
                <FormMessage className="text-[11px]" />
              </FormItem>
            )}
          />
        </div>

        {/* Guests + Venue */}
        <div className="grid grid-cols-2 gap-3">
          <FormField
            control={form.control}
            name="guestCount"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[12px] text-muted-foreground">Guest Count</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger className={cn(inputCls, "w-full")}>
                      <SelectValue placeholder="Approx. guests" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="bg-card border-border">
                    <SelectItem value="under-100">Under 100</SelectItem>
                    <SelectItem value="100-200">100 – 200</SelectItem>
                    <SelectItem value="200-350">200 – 350</SelectItem>
                    <SelectItem value="350-plus">350+</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage className="text-[11px]" />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="venue"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[12px] text-muted-foreground">Venue / City</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Anaheim, Pasadena..."
                    className={inputCls}
                    {...field}
                  />
                </FormControl>
                <FormMessage className="text-[11px]" />
              </FormItem>
            )}
          />
        </div>

        {/* Message */}
        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-[12px] text-muted-foreground">
                Anything else? <span className="text-muted-foreground/50">(optional)</span>
              </FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Tell us about your vision, special requirements, or questions..."
                  className={cn(inputCls, "resize-none min-h-[80px]")}
                  maxLength={600}
                  {...field}
                />
              </FormControl>
              <div className="flex justify-between">
                <FormMessage className="text-[11px]" />
                <span className="text-[10px] text-muted-foreground/50 ml-auto">
                  {field.value?.length ?? 0}/600
                </span>
              </div>
            </FormItem>
          )}
        />

        {/* Root error */}
        {form.formState.errors.root && (
          <p className="text-[12px] text-destructive text-center">
            {form.formState.errors.root.message}
          </p>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-[12px] font-medium tracking-[2px] uppercase text-primary-foreground transition-all duration-150 hover:opacity-90 hover:-translate-y-px hover:shadow-[0_8px_24px_rgba(184,151,58,0.25)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
        >
          {submitting ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Sending…
            </>
          ) : (
            "Send Inquiry"
          )}
        </button>

        <p className="text-center text-[11px] italic text-muted-foreground">
          No obligation · AJ Studios responds within 30 minutes
        </p>
      </form>
    </Form>
  );
}

const inputCls =
  "bg-input border-border text-foreground placeholder:text-muted-foreground/50 text-[13px] h-9 rounded-lg focus-visible:ring-primary/50";
