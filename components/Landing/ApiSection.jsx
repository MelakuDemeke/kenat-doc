"use client";

import { useState } from "react";
import Link from "next/link";
import { FiArrowRight, FiRefreshCw, FiGlobe, FiShield, FiCopy, FiCheck } from "react-icons/fi";
import { PricingCards } from "@/components/pricing/PricingCards.jsx";
import { API_BASE } from "@/lib/site.js";
import { usePricing } from "@/components/pricing/usePricing.js";

const REASONS = [
  {
    Icon: FiRefreshCw,
    title: "Holiday dates that stay right",
    body: "Eid al-Fitr and Eid al-Adha follow the official moon-sighting announcement, and the government sometimes declares one-off holidays. A pinned library version is wrong the day that happens. The API is not.",
  },
  {
    Icon: FiGlobe,
    title: "Any language, any runtime",
    body: "Go, Rust, Java, C#, Ruby, a spreadsheet, a no-code tool. Anything that can make an HTTP request gets the same Bahire Hasab engine.",
  },
  {
    Icon: FiShield,
    title: "No calendar logic to maintain",
    body: "Thirteen months, leap-year Pagume, movable feasts. Keep that out of your codebase and off your team's plate.",
  },
];

// Trimmed from the documented response in app/doc/api/endpoints/page.mdx.
const RESPONSE = `{
  "data": {
    "isHoliday": true,
    "ethiopian": { "year": 2018, "month": 1, "day": 17 },
    "gregorian": { "year": 2025, "month": 9, "day": 27 },
    "holidays": [
      { "key": "meskel",
        "name": "Finding of the True Cross (Meskel)", ... }
    ]
  }
}`;

export function ApiSection() {
  const { telebirrNumber } = usePricing();
  const [copied, setCopied] = useState(false);
  const request = `curl -H "Authorization: Bearer sk_live_..." \\\n  "${API_BASE}/holidays/is-holiday?date=2018-01-17&lang=english"`;

  const copy = () =>
    navigator.clipboard?.writeText(request).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });

  return (
    <section id="api" className="scroll-mt-24 border-t k-border">
      <div className="mx-auto w-full max-w-[88rem] px-5 sm:px-8 lg:px-12 py-20 lg:py-28">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14 items-start">
          {/* ---------- Why an API ---------- */}
          <div className="lg:col-span-6 min-w-0">
            <header className="max-w-2xl">
              <h2 className="text-3xl sm:text-[2.75rem] font-semibold tracking-[-0.035em] leading-[1.08] text-balance">
                Kenat over HTTP, <span className="k-accent">for every other language.</span>
              </h2>
              <p className="mt-4 text-lg k-muted leading-relaxed text-pretty">
                The libraries are free, MIT-licensed and always will be. If you write JavaScript, Python, PHP or Dart,
                use them: they run locally with no network call. The API is for everything else, and for holiday data
                you would rather not redeploy to update.
              </p>
            </header>

            <ul className="mt-10 divide-y divide-[var(--border)] border-y k-border">
              {REASONS.map(({ Icon, title, body }) => (
                <li key={title} className="flex gap-4 py-5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--accent-soft)] k-accent text-lg" aria-hidden="true">
                    <Icon />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold tracking-[-0.01em]">{title}</h3>
                    <p className="mt-1 k-muted leading-relaxed">{body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* ---------- Request / response ---------- */}
          <div className="lg:col-span-6 lg:pt-2 min-w-0">
            <div className="rounded-2xl border border-zinc-800 bg-[var(--code-bg)] shadow-2xl overflow-hidden">
              <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-3 font-mono text-xs text-zinc-500">
                <span>
                  <span className="text-sky-400">GET</span> /holidays/is-holiday
                </span>
                <button
                  onClick={copy}
                  className="inline-flex items-center gap-1.5 hover:text-zinc-100 transition-colors"
                  aria-label="Copy example request"
                >
                  {copied ? <FiCheck className="text-emerald-400" /> : <FiCopy />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
              <pre className="whitespace-pre-wrap break-all px-5 py-5 font-mono text-[0.85rem] leading-relaxed text-[var(--code-fg)]">
                <code>{request}</code>
              </pre>
              <div className="border-t border-zinc-800 px-5 py-3 font-mono text-xs text-zinc-500">
                200 OK · application/json
              </div>
              <pre className="overflow-x-auto px-5 pb-5 font-mono text-[0.85rem] leading-relaxed text-zinc-300">
                <code>{RESPONSE}</code>
              </pre>
            </div>
            <p className="mt-3 text-sm k-subtle">
              Whether a date is a holiday, in both calendars, with the matching holidays.
            </p>
          </div>
        </div>

        {/* ---------- Pricing ---------- */}
        <div id="pricing" className="scroll-mt-24 mt-20 lg:mt-24">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
            <header className="max-w-2xl">
              <h3 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em]">Pricing</h3>
              <p className="mt-2 k-muted leading-relaxed">
                Start free, no card. Paid plans are settled by Telebirr transfer to{" "}
                <span className="font-mono text-[var(--fg)] tabular">{telebirrNumber}</span> and confirmed by hand.
              </p>
            </header>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link href="/console" className="k-btn">
                Get an API key <FiArrowRight aria-hidden="true" />
              </Link>
              <Link href="/doc/api" className="k-link font-medium">
                API documentation
              </Link>
            </div>
          </div>

          <div className="mt-10">
            <PricingCards />
          </div>

          <p className="mt-6 text-sm k-subtle">
            Need more than 2M requests, an SLA, or an invoice in ETB?{" "}
            <a href="https://t.me/kenat_bot" className="k-link">
              Get in touch
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
