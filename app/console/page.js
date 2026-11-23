import Link from "next/link";
import { FiArrowRight, FiShield } from "react-icons/fi";
import { toEC, toGeez, monthNames } from "kenat";
import { currentUser } from "@/lib/firebase/session.js";
import { Plans } from "@/lib/api/auth.js";
import { getDb } from "@/lib/firebase/admin.js";
import { SignIn } from "@/components/console/SignIn.jsx";
import { KeyManager } from "@/components/console/KeyManager.jsx";

/**
 * Computed on the server so the sign-in page cannot flash a mismatched date during
 * hydration. Safe because this route is already force-dynamic.
 */
function todayInEthiopia() {
  const now = new Date();
  const ec = toEC(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const pad = (n) => String(n).padStart(2, "0");

  return {
    ...ec,
    dayGeez: toGeez(ec.day),
    monthAmharic: monthNames.amharic[ec.month - 1],
    ethiopianIso: `${ec.year}-${pad(ec.month)}-${pad(ec.day)}`,
    gregorianLabel: now.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
  };
}

// Reads a session cookie, so it can never be statically rendered.
export const dynamic = "force-dynamic";

export const metadata = {
  title: "API Console",
  description: "Create and manage your Kenat API keys.",
};

export default async function ConsolePage() {
  const user = await currentUser();

  let plan = Plans.free;
  let planExpiresAt = null;
  if (user) {
    const profile = await (await getDb()).collection("users").doc(user.uid).get();
    plan = Plans[profile.data()?.plan ?? "free"] ?? Plans.free;
    planExpiresAt = profile.data()?.planExpiresAt ?? null;
  }

  return (
    <div className="k-page min-h-screen">
      <div className="mx-auto w-full max-w-[72rem] px-5 sm:px-8 lg:px-12 pt-12 pb-20 lg:pt-16 lg:pb-28">
        <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-b k-border pb-8 mb-10">
          <div className="max-w-2xl">
            <h1 className="text-4xl sm:text-5xl font-semibold tracking-[-0.045em] leading-[1.05]">API console</h1>
            <p className="mt-3 text-lg k-muted leading-relaxed">
              Ethiopian calendar conversion, holidays and Bahire Hasab over HTTP.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            {user?.isAdmin && (
              <Link href="/console/admin" className="k-btn k-btn-ghost k-btn-sm">
                <FiShield aria-hidden="true" /> Admin
              </Link>
            )}
            <Link href="/doc/api" className="k-link inline-flex items-center gap-1.5 font-medium">
              API docs <FiArrowRight aria-hidden="true" />
            </Link>
          </div>
        </header>

        {user ? (
          <KeyManager user={user} plan={plan} planExpiresAt={planExpiresAt} />
        ) : (
          <SignIn today={todayInEthiopia()} />
        )}
      </div>
    </div>
  );
}
