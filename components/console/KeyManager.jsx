"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import Link from "next/link";
import {
  FiCopy, FiTrash2, FiPlus, FiCheck, FiKey, FiLogOut, FiArrowRight, FiTerminal, FiClock,
} from "react-icons/fi";
import { auth } from "@/lib/firebase/client.js";
import { API_BASE } from "@/lib/site.js";
import { PricingCards } from "@/components/pricing/PricingCards.jsx";
import { UpgradeDialog } from "@/components/console/UpgradeDialog.jsx";

const PLAN_STYLE = {
  free: "k-muted bg-[var(--surface)]",
  pro: "k-accent bg-[var(--accent-soft)]",
  business: "text-[var(--bg)] bg-[var(--fg)]",
};

const panel = "k-card";

function CopyButton({ value, label = "Copy", className = "" }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      aria-label={label}
      className={`p-2 rounded-lg transition-colors cursor-pointer ${className}`}
    >
      {copied ? <FiCheck size={15} className="text-emerald-500" /> : <FiCopy size={15} />}
    </button>
  );
}

/**
 * The payoff screen. The secret exists in the browser exactly once, so this pairs it
 * with a request that already has the key in it — the shortest path from "signed up"
 * to "it works".
 */
function NewKey({ secret, onDismiss }) {
  const example = `curl -H "Authorization: Bearer ${secret}" \\\n  "${API_BASE}/holidays/2018?tags=public&lang=english"`;

  return (
    <div className="k-card overflow-hidden border-sky-500/60! dark:border-sky-400/50! ring-1 ring-sky-500/15">
      <div className="px-6 py-5">
        <h3 className="flex items-center gap-2 font-semibold">
          <FiCheck className="k-accent" aria-hidden="true" /> Your key is ready
        </h3>
        <p className="mt-1 text-sm k-muted">
          Copy it now: this is the only time it is shown. Only its hash is stored.
        </p>

        <div className="mt-4 flex items-center gap-2 rounded-lg border k-border bg-[var(--surface)] px-3 py-2">
          <code className="flex-1 font-mono text-sm break-all">{secret}</code>
          <CopyButton value={secret} label="Copy API key" className="k-muted hover:text-[var(--fg)] hover:bg-[var(--border)] shrink-0" />
        </div>
      </div>

      <div className="border-t k-border px-6 py-5">
        <p className="k-eyebrow flex items-center gap-2 mb-2.5">
          <FiTerminal aria-hidden="true" /> Try it now
        </p>
        <div className="relative group rounded-xl border border-zinc-800 bg-[var(--code-bg)] overflow-hidden">
          <CopyButton
            value={example}
            label="Copy example request"
            className="absolute top-1.5 right-1.5 text-zinc-400 hover:text-zinc-100 hover:bg-white/5 opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
          />
          <pre className="overflow-x-auto px-4 py-3 font-mono text-[0.8rem] leading-relaxed text-[var(--code-fg)]">
            <code>{example}</code>
          </pre>
        </div>
      </div>

      <div className="border-t k-border bg-[var(--surface)] px-6 py-3 flex items-center justify-between gap-4">
        <Link href="/doc/api" className="k-link inline-flex items-center gap-1.5 text-sm font-medium">
          Read the API docs <FiArrowRight aria-hidden="true" />
        </Link>
        <button onClick={onDismiss} className="k-btn k-btn-ghost k-btn-sm">
          I&apos;ve saved it
        </button>
      </div>
    </div>
  );
}

/**
 * Expiry is enforced at the edge, so a lapsed plan is already back on free limits.
 * Saying so plainly beats letting someone discover it through a 429.
 */
function renewalState(plan, expiresAt) {
  if (!expiresAt || plan.name === "free") return null;
  const days = Math.ceil((expiresAt - Date.now()) / 86_400_000);
  const on = new Date(expiresAt).toLocaleDateString("en-GB", { day: "numeric", month: "long" });

  if (days < 0) {
    return { tone: "text-rose-600 dark:text-rose-400", message: `Your ${plan.name} plan expired on ${on}. You are on free limits until it is renewed.` };
  }
  if (days <= 7) {
    return { tone: "text-amber-600 dark:text-amber-400", message: `Your ${plan.name} plan ends in ${days} ${days === 1 ? "day" : "days"}, on ${on}. Renew below to keep your limits.` };
  }
  return { tone: "k-subtle", message: `${plan.name.charAt(0).toUpperCase() + plan.name.slice(1)} plan renews on ${on}.` };
}

function UsageMeter({ used, plan, expiresAt }) {
  const renewal = renewalState(plan, expiresAt);
  const ratio = Math.min(100, (used / plan.monthlyQuota) * 100);
  const tone = ratio > 90 ? "bg-rose-500" : ratio > 70 ? "bg-amber-500" : "bg-sky-500";

  return (
    <div className={`${panel} px-5 py-4`}>
      <div className="flex items-baseline justify-between mb-2.5">
        <h2 className="text-sm font-medium k-muted">Requests this month</h2>
        <p className="text-sm font-mono tabular-nums text-[var(--fg)]">
          {used.toLocaleString()}
          <span className="k-subtle"> / {plan.monthlyQuota.toLocaleString()}</span>
        </p>
      </div>
      <div className="h-1.5 rounded-full bg-[var(--border)] overflow-hidden">
        <div className={`h-full rounded-full transition-all ${tone}`} style={{ width: `${ratio}%` }} />
      </div>
      <p className="mt-2.5 text-xs k-subtle">
        Up to {plan.limit.toLocaleString()} requests a minute. Resets on the 1st, UTC.
      </p>
      {renewal && (
        <p className={`mt-1.5 text-xs ${renewal.tone}`}>{renewal.message}</p>
      )}
    </div>
  );
}

/** First run: one thing to do, and nothing competing with it. */
function FirstKey({ onCreate, creating }) {
  return (
    <div className={`${panel} px-6 py-10 text-center`}>
      <div className="w-11 h-11 rounded-xl bg-sky-100 dark:bg-sky-900/40 k-accent grid place-items-center mx-auto mb-4">
        <FiKey size={20} />
      </div>
      <h2 className="text-lg font-semibold text-[var(--fg)] mb-1.5">Create your first API key</h2>
      <p className="text-sm k-muted max-w-sm mx-auto mb-6">
        You get 1,000 requests a month on the free plan. No card, and the key works the moment
        it is created.
      </p>
      <button
        onClick={() => onCreate("Default key")}
        disabled={creating}
        className="k-btn"
      >
        <FiPlus size={16} /> {creating ? "Creating…" : "Create key"}
      </button>
    </div>
  );
}

function KeyRow({ apiKey, onRevoke }) {
  const created = new Date(apiKey.createdAt).toLocaleDateString("en-GB", {
    day: "numeric", month: "short", year: "numeric",
  });

  return (
    <li className="flex items-center gap-4 px-5 py-3.5 border-b k-border last:border-0">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-[var(--fg)] truncate">{apiKey.name}</p>
        <p className="font-mono text-xs k-subtle truncate">{apiKey.prefix}</p>
      </div>
      <div className="hidden sm:block text-right shrink-0">
        <p className="text-xs font-mono tabular-nums k-muted">
          {(apiKey.usage ?? 0).toLocaleString()}
        </p>
        <p className="text-[11px] k-subtle">requests</p>
      </div>
      <p className="hidden md:block text-[11px] k-subtle w-24 text-right shrink-0">{created}</p>
      <button
        onClick={() => onRevoke(apiKey)}
        aria-label={`Revoke ${apiKey.name}`}
        className="p-2 rounded-lg k-subtle hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors cursor-pointer shrink-0"
      >
        <FiTrash2 size={15} />
      </button>
    </li>
  );
}

export function KeyManager({ user, plan, planExpiresAt }) {
  const router = useRouter();
  const [keys, setKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newSecret, setNewSecret] = useState(null);
  const [name, setName] = useState("");
  const [error, setError] = useState(null);
  const [requests, setRequests] = useState([]);
  const [upgradePlan, setUpgradePlan] = useState(null);

  async function load() {
    const res = await fetch("/api/console/keys");
    if (res.ok) setKeys((await res.json()).keys);
    setLoading(false);
  }

  async function loadRequests() {
    const res = await fetch("/api/console/upgrade");
    if (res.ok) setRequests((await res.json()).requests);
  }

  useEffect(() => {
    load();
    loadRequests();
  }, []);

  async function create(explicitName) {
    setCreating(true);
    setError(null);
    const res = await fetch("/api/console/keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: explicitName ?? name }),
    });
    const body = await res.json();
    if (res.ok) {
      setNewSecret(body.secret);
      setName("");
      await load();
    } else {
      setError(body.error);
    }
    setCreating(false);
  }

  async function revoke(apiKey) {
    if (!confirm(`Revoke "${apiKey.name}"? Anything using it stops working immediately.`)) return;
    const res = await fetch(`/api/console/keys/${apiKey.id}`, { method: "DELETE" });
    if (res.ok) await load();
  }

  async function handleSignOut() {
    await signOut(auth);
    await fetch("/api/auth/session", { method: "DELETE" });
    router.refresh();
  }

  const live = keys.filter((k) => !k.revoked);
  const used = live.reduce((sum, k) => sum + (k.usage ?? 0), 0);
  const atLimit = live.length >= 5;
  const pending = requests.find((r) => r.status === "pending");

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          {user.picture ? (
            <img src={user.picture} alt="" className="w-9 h-9 rounded-full" />
          ) : (
            <div className="w-9 h-9 rounded-full bg-[var(--border)]" />
          )}
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--fg)] truncate">
              {user.name || user.email}
            </p>
            <div className="flex items-center gap-2">
              <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium capitalize ${PLAN_STYLE[plan.name]}`}>
                {plan.name}
              </span>
              <span className="text-xs k-subtle truncate">{user.email}</span>
            </div>
          </div>
        </div>
        <button
          onClick={handleSignOut}
          className="k-btn k-btn-ghost k-btn-sm"
        >
          <FiLogOut size={14} /> Sign out
        </button>
      </div>

      {newSecret && <NewKey secret={newSecret} onDismiss={() => setNewSecret(null)} />}

      {loading ? (
        <div className={`${panel} px-5 py-10`}>
          <p className="text-sm k-subtle text-center">Loading your keys…</p>
        </div>
      ) : live.length === 0 && !newSecret ? (
        <FirstKey onCreate={create} creating={creating} />
      ) : (
        <>
          <UsageMeter used={used} plan={plan} expiresAt={planExpiresAt} />

          <div className={`${panel} overflow-hidden`}>
            <div className="flex items-center justify-between px-5 py-3 border-b k-border">
              <h2 className="text-sm font-medium k-muted">
                API keys <span className="k-subtle">({live.length}/5)</span>
              </h2>
              <Link href="/doc/api" className="text-xs k-accent hover:underline inline-flex items-center gap-1">
                Docs <FiArrowRight size={11} />
              </Link>
            </div>

            {live.length > 0 && (
              <ul>
                {live.map((k) => (
                  <KeyRow key={k.id} apiKey={k} onRevoke={revoke} />
                ))}
              </ul>
            )}

            <div className="px-5 py-3.5 bg-[var(--surface)] border-t k-border">
              {atLimit ? (
                <p className="text-xs k-subtle">
                  You have the maximum of five keys. Revoke one to create another.
                </p>
              ) : (
                <div className="flex gap-2">
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && !creating && create()}
                    placeholder="Name a new key, e.g. production"
                    maxLength={40}
                    className="k-input flex-1"
                  />
                  <button
                    onClick={() => create()}
                    disabled={creating}
                    className="k-btn k-btn-sm shrink-0"
                  >
                    <FiPlus size={15} /> {creating ? "Creating…" : "Create"}
                  </button>
                </div>
              )}
              {error && <p className="mt-2 text-sm text-rose-600 dark:text-rose-400">{error}</p>}
            </div>
          </div>
        </>
      )}

      <section className="pt-4">
        <div className="mb-4">
          <h2 className="text-xl font-semibold tracking-[-0.02em]">Plans</h2>
          <p className="text-sm k-muted">
            Paid by Telebirr transfer and confirmed by hand.
          </p>
        </div>

        {pending && (
          <div className="mb-4 flex items-start gap-2.5 px-4 py-3 rounded-xl border border-amber-300 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/20">
            <FiClock size={16} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
            <div className="text-sm">
              <p className="font-medium text-amber-900 dark:text-amber-200">
                {pending.plan.charAt(0).toUpperCase() + pending.plan.slice(1)} upgrade awaiting confirmation
              </p>
              <p className="text-amber-800/80 dark:text-amber-300/80 mt-0.5">
                Transaction <span className="font-mono">{pending.txnId}</span> submitted{" "}
                {new Date(pending.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}.
                Your plan changes once the transfer is verified.
              </p>
            </div>
          </div>
        )}

        <PricingCards
          currentPlan={plan.name}
          pendingPlan={pending?.plan}
          onChoose={(id) => setUpgradePlan(id)}
        />
      </section>

      {upgradePlan && (
        <UpgradeDialog
          planId={upgradePlan}
          onClose={() => setUpgradePlan(null)}
          onSubmitted={async () => {
            setUpgradePlan(null);
            await loadRequests();
          }}
        />
      )}
    </div>
  );
}
