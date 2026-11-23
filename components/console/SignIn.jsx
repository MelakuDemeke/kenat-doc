"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithPopup, getIdToken } from "firebase/auth";
import { FaGithub, FaGoogle } from "react-icons/fa";
import { FiCheck } from "react-icons/fi";
import { auth, googleProvider, githubProvider } from "@/lib/firebase/client.js";

const INCLUDED = [
  "1,000 requests a month on the free plan, no card",
  "Ethiopian ↔ Gregorian conversion in both directions",
  "Holidays by year or month, and a per-date holiday check",
  "Keys work the moment they are created",
];

/**
 * The Ethiopian year is thirteen months: twelve of thirty days, then Pagume, which
 * is five days long (six in a leap year). Rendering the whole year as thirteen cells
 * with today's month filled says what the product is faster than a paragraph would.
 */
function MonthStrip({ month }) {
  return (
    <div className="flex items-end gap-[3px]" aria-hidden="true">
      {Array.from({ length: 13 }, (_, i) => {
        const isCurrent = i + 1 === month;
        const isPagume = i === 12;
        return (
          <span
            key={i}
            className={[
              "rounded-[2px]",
              // Pagume is a stub of a month, so it is drawn as a stub of a bar.
              isPagume ? "w-1.5" : "w-2.5",
              isCurrent ? "h-5 bg-sky-500" : "h-3 bg-[var(--border)]",
            ].join(" ")}
          />
        );
      })}
    </div>
  );
}

function ProviderButton({ icon, label, onClick, busy, disabled }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="k-btn k-btn-ghost w-full justify-center disabled:cursor-wait"
    >
      <span aria-hidden="true">{icon}</span>
      {busy ? "Opening…" : label}
    </button>
  );
}

export function SignIn({ today }) {
  const router = useRouter();
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(null);

  async function signIn(provider, label) {
    setBusy(label);
    setError(null);
    try {
      const credential = await signInWithPopup(auth, provider);
      const idToken = await getIdToken(credential.user, true);

      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "Sign-in did not complete.");

      // The session lives in a cookie the server reads, so re-render from the server.
      router.refresh();
    } catch (err) {
      if (err.code === "auth/popup-closed-by-user") return setBusy(null);
      if (err.code === "auth/account-exists-with-different-credential") {
        setError("That email is already registered with the other provider. Use that one instead.");
      } else if (err.code === "auth/operation-not-allowed") {
        setError("That provider is not enabled yet. Try the other one.");
      } else {
        setError(err.message ?? "Sign-in did not complete.");
      }
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14 items-start">
      {/* ---------- What you get ---------- */}
      <div className="lg:col-span-6 lg:pt-4 min-w-0">
        <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] leading-tight text-balance">
          Get an API key in under a minute.
        </h2>
        <p className="mt-3 text-lg k-muted leading-relaxed max-w-xl">
          Sign in with GitHub or Google, create a key, and call the same engine the libraries use from any language.
        </p>
        <ul className="mt-8 space-y-3">
          {INCLUDED.map((item) => (
            <li key={item} className="flex gap-3">
              <FiCheck className="mt-1 shrink-0 k-accent" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-sm k-subtle">
          Writing JavaScript, Python, Dart or PHP? The{" "}
          <a href="/doc/installation" className="k-link">
            libraries
          </a>{" "}
          run locally, stay free and are MIT-licensed.
        </p>
      </div>

      {/* ---------- Sign-in card (first on small screens: it is the action) ---------- */}
      <div className="order-first lg:order-none lg:col-span-6 min-w-0">
        <div className="relative isolate mx-auto w-full max-w-[28rem] lg:ml-auto lg:mr-0">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[110%] w-[110%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-400/20 blur-[90px] dark:bg-sky-500/15"
          />
          <div className="k-card overflow-hidden">
            {/* Identity: the product demonstrating itself. */}
            <div className="px-7 pt-7 pb-6">
              <p className="k-eyebrow">Today, computed by Kenat</p>
              {today ? (
                <>
                  <div className="mt-4 flex items-baseline gap-3">
                    <span className="k-am text-6xl leading-none" lang="am">
                      {today.dayGeez}
                    </span>
                    <span className="k-am text-xl k-muted" lang="am">
                      {today.monthAmharic}
                    </span>
                  </div>
                  <p className="mt-3 font-mono text-xs k-subtle tabular">
                    {today.ethiopianIso} EC · {today.gregorianLabel}
                  </p>
                  <div className="mt-5 flex items-center gap-3">
                    <MonthStrip month={today.month} />
                    <span className="text-xs k-subtle">month {today.month} of 13</span>
                  </div>
                </>
              ) : (
                <p className="mt-3 text-lg k-muted">The Ethiopian calendar, over HTTP.</p>
              )}
            </div>

            <div className="border-t k-border px-7 py-6">
              <h2 className="text-base font-semibold">Sign in to get an API key</h2>
              <p className="mt-1 text-sm k-muted">Conversion, holidays and Bahire Hasab for any language.</p>

              <div className="mt-5 space-y-2.5">
                <ProviderButton
                  icon={<FaGithub size={17} />}
                  label="Continue with GitHub"
                  onClick={() => signIn(githubProvider, "github")}
                  busy={busy === "github"}
                  disabled={Boolean(busy)}
                />
                <ProviderButton
                  icon={<FaGoogle size={15} />}
                  label="Continue with Google"
                  onClick={() => signIn(googleProvider, "google")}
                  busy={busy === "google"}
                  disabled={Boolean(busy)}
                />
              </div>

              {error && (
                <p className="mt-4 border-l-2 border-red-500 pl-3 text-sm text-red-600 dark:text-red-400" role="alert">
                  {error}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
