"use client";

import Link from "next/link";
import { FiCheck, FiX, FiArrowRight } from "react-icons/fi";
import { PLAN_ORDER, CURRENCY } from "@/lib/api/pricing.js";
import { usePricing } from "./usePricing.js";

/**
 * Shared by the marketing page and the console.
 *
 * With `onChoose` it becomes interactive (console: start an upgrade). Without it,
 * the cards link to the console, because a signed-out visitor cannot pay for
 * anything until they have an account.
 */
export function PricingCards({ currentPlan, onChoose, pendingPlan }) {
  const { plans: PRICING } = usePricing();

  return (
    <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {PLAN_ORDER.map((id) => {
        const plan = PRICING[id];
        const isCurrent = currentPlan === id;
        const isPending = pendingPlan === id;
        const featured = plan.popular && !isCurrent;
        const free = plan.priceETB === 0;

        return (
          <li
            key={id}
            className={[
              "k-card relative flex flex-col p-6 sm:p-7",
              featured ? "border-sky-500/70! dark:border-sky-400/60! ring-1 ring-sky-500/20" : "",
              isCurrent ? "ring-2 ring-[var(--fg)]/15" : "",
            ].join(" ")}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-base font-semibold tracking-[-0.01em]">{plan.label}</h3>
              {isCurrent ? (
                <span className="rounded-full bg-[var(--fg)] px-2.5 py-0.5 text-xs font-medium text-[var(--bg)]">Your plan</span>
              ) : featured ? (
                <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-medium k-accent">Most popular</span>
              ) : null}
            </div>

            <div className="mt-4 flex items-baseline gap-1.5">
              {free ? (
                <span className="text-4xl font-semibold tracking-[-0.04em]">Free</span>
              ) : (
                <>
                  <span className="text-4xl font-semibold tracking-[-0.04em] tabular">{plan.priceETB.toLocaleString()}</span>
                  <span className="text-sm k-subtle">{CURRENCY} / month</span>
                </>
              )}
            </div>
            <p className="mt-2 k-muted leading-relaxed">{plan.tagline}</p>

            <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border k-border bg-[var(--border)] text-sm">
              <div className="bg-[var(--surface)] px-3.5 py-2.5">
                <dt className="k-subtle text-xs">Requests</dt>
                <dd className="mt-0.5 font-mono tabular">{plan.quota.toLocaleString()}/mo</dd>
              </div>
              <div className="bg-[var(--surface)] px-3.5 py-2.5">
                <dt className="k-subtle text-xs">Rate limit</dt>
                <dd className="mt-0.5 font-mono tabular">{plan.burst.toLocaleString()}/min</dd>
              </div>
            </dl>

            <ul className="mt-6 flex-1 space-y-2.5 text-sm">
              {plan.features.map((f) => (
                <li key={f} className="flex gap-2.5">
                  <FiCheck className="mt-0.5 shrink-0 k-accent" aria-hidden="true" />
                  <span>{f}</span>
                </li>
              ))}
              {plan.unavailable.map((f) => (
                <li key={f} className="flex gap-2.5 k-subtle">
                  <FiX className="mt-0.5 shrink-0" aria-hidden="true" />
                  <span className="line-through decoration-[var(--border)]">{f}</span>
                </li>
              ))}
            </ul>

            <div className="mt-7">
              {isCurrent ? (
                <p className="py-2.5 text-center text-sm k-subtle">Currently active</p>
              ) : isPending ? (
                <p className="py-2.5 text-center text-sm text-[var(--amber)]">Awaiting confirmation</p>
              ) : onChoose ? (
                <button
                  onClick={() => onChoose(id)}
                  disabled={free}
                  className={["k-btn k-btn-sm w-full justify-center", featured ? "" : "k-btn-ghost"].join(" ")}
                >
                  {free ? "Default plan" : `Upgrade to ${plan.label}`}
                </button>
              ) : (
                <Link
                  href="/console"
                  className={["k-btn k-btn-sm w-full justify-center", featured ? "" : "k-btn-ghost"].join(" ")}
                >
                  {free ? "Start free" : `Choose ${plan.label}`} <FiArrowRight aria-hidden="true" />
                </Link>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
