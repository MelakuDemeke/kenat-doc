"use client";

import { useEffect, useState } from "react";
import { FiCheck, FiX, FiCopy, FiInbox, FiRefreshCw } from "react-icons/fi";
import { CURRENCY } from "@/lib/api/pricing.js";

const STATUS_STYLE = {
  pending: "text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-900/40",
  approved: "text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-900/40",
  rejected: "text-rose-700 dark:text-rose-300 bg-rose-100 dark:bg-rose-900/40",
};

function when(ts) {
  return new Date(ts).toLocaleString("en-GB", {
    day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
  });
}

function RequestRow({ request, onReview }) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(null);
  const [copied, setCopied] = useState(false);
  const isPending = request.status === "pending";

  async function act(status) {
    if (status === "approved" && !confirm(`Approve ${request.email} onto ${request.plan}? Their limits change immediately.`)) return;
    setBusy(status);
    await onReview({ id: request.id, status, adminNote: note });
    setBusy(null);
  }

  return (
    <li className="px-4 py-3.5 border-b k-border last:border-0">
      <div className="flex items-start gap-4 flex-wrap sm:flex-nowrap">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm font-medium text-[var(--fg)] truncate">
              {request.name || request.email}
            </p>
            <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium capitalize ${STATUS_STYLE[request.status]}`}>
              {request.status}
            </span>
          </div>
          <p className="text-xs k-subtle truncate">{request.email}</p>

          <div className="mt-2 flex items-center gap-2">
            {/* The transaction ID is what gets matched against the Telebirr SMS. */}
            <code className="px-2 py-1 rounded-md bg-[var(--surface)] font-mono text-xs text-[var(--fg)]">
              {request.txnId}
            </code>
            <button
              onClick={async () => {
                await navigator.clipboard.writeText(request.txnId);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              aria-label="Copy transaction ID"
              className="p-1 rounded k-subtle hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              {copied ? <FiCheck size={13} className="text-emerald-500" /> : <FiCopy size={13} />}
            </button>
          </div>

          {request.payerPhone && (
            <p className="mt-1 text-xs k-subtle">
              Paid from <span className="font-mono">{request.payerPhone}</span>
            </p>
          )}
          {request.note && (
            <p className="mt-1 text-xs k-muted italic">“{request.note}”</p>
          )}
        </div>

        <div className="text-right shrink-0">
          <p className="text-sm font-mono tabular-nums text-[var(--fg)]">
            {request.amountETB?.toLocaleString()} {CURRENCY}
          </p>
          <p className="text-xs capitalize k-subtle">{request.plan}</p>
          <p className="text-[11px] k-subtle mt-0.5">{when(request.createdAt)}</p>
        </div>
      </div>

      {isPending ? (
        <div className="mt-3 flex gap-2 flex-wrap">
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Note (optional)"
            maxLength={300}
            className="k-input flex-1 min-w-[10rem] py-1.5! text-xs!"
          />
          <button
            onClick={() => act("approved")}
            disabled={busy}
            className="k-btn k-btn-sm"
          >
            <FiCheck size={13} /> {busy === "approved" ? "Approving…" : "Approve"}
          </button>
          <button
            onClick={() => act("rejected")}
            disabled={busy}
            className="k-btn k-btn-ghost k-btn-sm hover:text-red-600! dark:hover:text-red-400!"
          >
            <FiX size={13} /> Reject
          </button>
        </div>
      ) : (
        <p className="mt-2 text-[11px] k-subtle">
          {request.status} by {request.reviewedBy} · {when(request.reviewedAt)}
          {request.adminNote ? ` · ${request.adminNote}` : ""}
        </p>
      )}
    </li>
  );
}

export function UpgradeQueue() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);
  const [showAll, setShowAll] = useState(false);

  async function load() {
    const res = await fetch("/api/admin/upgrades");
    if (res.ok) setRequests((await res.json()).requests);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function review(body) {
    const res = await fetch("/api/admin/upgrades", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const result = await res.json();
    setMessage(res.ok ? `Request ${body.status}.` : `Failed: ${result.error}`);
    if (res.ok) await load();
    setTimeout(() => setMessage(null), 3000);
  }

  const pending = requests.filter((r) => r.status === "pending");
  const visible = showAll ? requests : pending;

  return (
    <section>
      <div className="flex items-end justify-between gap-4 mb-3 flex-wrap">
        <div>
          <h2 className="text-xl font-semibold tracking-[-0.02em]">
            Payment requests
            {pending.length > 0 && (
              <span className="ml-2 px-2 py-0.5 rounded-full bg-amber-500 text-white text-[11px] font-semibold align-middle">
                {pending.length} waiting
              </span>
            )}
          </h2>
          <p className="text-sm k-muted">
            Match the transaction ID against your Telebirr messages, then approve.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAll((v) => !v)}
            className="px-3 py-1.5 text-xs rounded-lg border k-border hover:border-sky-500/60 transition-colors cursor-pointer"
          >
            {showAll ? "Pending only" : `All (${requests.length})`}
          </button>
          <button
            onClick={load}
            aria-label="Refresh requests"
            className="p-2 rounded-lg border k-border k-subtle hover:border-sky-500/60 transition-colors cursor-pointer"
          >
            <FiRefreshCw size={14} />
          </button>
        </div>
      </div>

      {message && (
        <p className="mb-3 text-sm k-accent bg-[var(--accent-soft)] border border-sky-500/20 rounded-lg px-3 py-2">
          {message}
        </p>
      )}

      <div className="k-card overflow-hidden">
        {loading ? (
          <p className="px-4 py-8 text-sm k-subtle">Loading requests…</p>
        ) : visible.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <FiInbox size={22} className="mx-auto mb-2 text-[var(--border)]" />
            <p className="text-sm k-subtle">
              {requests.length === 0 ? "No payment requests yet." : "Nothing waiting. All caught up."}
            </p>
          </div>
        ) : (
          <ul>
            {visible.map((r) => (
              <RequestRow key={r.id} request={r} onReview={review} />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
